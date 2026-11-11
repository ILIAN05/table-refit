-- Privileged regression fixtures; never persist test data.
BEGIN;
DO $$
DECLARE r uuid:=gen_random_uuid(); u uuid:=gen_random_uuid(); c uuid; m uuid; t uuid; s uuid;
  opts jsonb; lines jsonb; a uuid; b uuid; request uuid; first_order jsonb; repeated jsonb; inv uuid; stock numeric;
BEGIN
  INSERT INTO public.restaurants(id,name,is_demo) VALUES(r,'Hardening tests',true);
  INSERT INTO public.restaurant_members(restaurant_id,user_id,role) VALUES(r,u,'manager');
  PERFORM set_config('request.jwt.claim.sub',u::text,true);
  INSERT INTO public.menu_categories(restaurant_id,name) VALUES(r,'Test') RETURNING id INTO c;
  INSERT INTO public.tables(restaurant_id,number,qr_token) VALUES(r,1,'test-'||r) RETURNING id INTO t;
  opts:='[{"group_name":"Size","name":"Small","price_delta":-1},{"group_name":"Size","name":"Large","price_delta":1}]';
  m:=public.save_menu_item(NULL,jsonb_build_object('category_id',c,'name','Test dish','price',10,'options',opts));
  SELECT id INTO a FROM public.menu_item_options WHERE menu_item_id=m AND name='Small';
  SELECT id INTO b FROM public.menu_item_options WHERE menu_item_id=m AND name='Large';
  IF a IS NULL OR b IS NULL THEN RAISE EXCEPTION 'Atomic options missing'; END IF;
  BEGIN
    PERFORM public.save_menu_item(NULL,jsonb_build_object('category_id',c,'name','Invalid dish','price',1,'options',jsonb_build_array(jsonb_build_object('group_name','Size','name','Small','price_delta',-2))));
    RAISE EXCEPTION 'Expected negative price rejection';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'INVALID_OPTION' THEN RAISE; END IF; END;
  IF EXISTS(SELECT 1 FROM public.menu_items WHERE restaurant_id=r AND name='Invalid dish') THEN RAISE EXCEPTION 'Partial item persisted'; END IF;
  BEGIN
    PERFORM public.save_menu_item(m,jsonb_build_object('category_id',c,'name','Changed','price',0));
    RAISE EXCEPTION 'Expected existing options price rejection';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'INVALID_OPTION' THEN RAISE; END IF; END;
  IF NOT EXISTS(SELECT 1 FROM public.menu_items WHERE id=m AND name='Test dish' AND price=10) THEN RAISE EXCEPTION 'Failed edit changed item'; END IF;
  PERFORM public.save_item_options(m,jsonb_build_array(jsonb_build_object('id',a,'group_name','Size','name','Small updated','price_delta',-1),jsonb_build_object('id',b,'group_name','Size','name','Large','price_delta',1)));
  IF NOT EXISTS(SELECT 1 FROM public.menu_item_options WHERE id=a AND name='Small updated') THEN RAISE EXCEPTION 'Option id changed'; END IF;
  BEGIN
    PERFORM public.save_item_options(m,jsonb_build_array(jsonb_build_object('id',a,'group_name','Size','name','Small','price_delta',-11)));
    RAISE EXCEPTION 'Expected standalone negative rejection';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'INVALID_OPTION' THEN RAISE; END IF; END;
  lines:=jsonb_build_array(jsonb_build_object('menu_item_id',m,'quantity',1,'option_ids',jsonb_build_array(a,b)));
  BEGIN
    PERFORM public.place_order('test-'||r,lines,gen_random_uuid());
    RAISE EXCEPTION 'Expected duplicate group rejection';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'INVALID_OPTION' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.staff_place_order(t,lines,gen_random_uuid());
    RAISE EXCEPTION 'Expected staff duplicate group rejection';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'INVALID_OPTION' THEN RAISE; END IF; END;
  inv:=public.save_inventory_item(r,NULL,'{"name":"Ingredient","unit":"st","initial_stock":10,"low_stock_threshold":0}');
  PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',inv,'quantity_per_portion',1)));
  lines:=jsonb_build_array(jsonb_build_object('menu_item_id',m,'quantity',1,'option_ids',jsonb_build_array(a)));
  request:=gen_random_uuid();
  first_order:=public.place_order('test-'||r,lines,request);
  repeated:=public.place_order('test-'||r,lines,request);
  IF first_order->>'order_id'<>repeated->>'order_id' OR repeated->>'duplicate'<>'true' THEN RAISE EXCEPTION 'Idempotency failed'; END IF;
  SELECT current_stock INTO stock FROM public.inventory_items WHERE id=inv;
  IF stock<>9 THEN RAISE EXCEPTION 'Duplicate decremented stock'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.order_items WHERE order_id=(first_order->>'order_id')::uuid AND unit_price=9) THEN RAISE EXCEPTION 'Price snapshot failed'; END IF;
  BEGIN
    PERFORM public.place_order('test-'||r,jsonb_build_array(jsonb_build_object('menu_item_id',m,'quantity',10)),gen_random_uuid());
    RAISE EXCEPTION 'Expected insufficient stock';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'OUT_OF_STOCK' THEN RAISE; END IF; END;
  IF (SELECT current_stock FROM public.inventory_items WHERE id=inv)<>9 THEN RAISE EXCEPTION 'Stock rejection not atomic'; END IF;
  FOR i IN 1..4 LOOP PERFORM public.place_order('test-'||r,lines,gen_random_uuid()); END LOOP;
  BEGIN
    PERFORM public.place_order('test-'||r,lines,gen_random_uuid());
    RAISE EXCEPTION 'Expected guest rate limit';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'RATE_LIMITED' THEN RAISE; END IF; END;
  PERFORM public.staff_place_order(t,lines,gen_random_uuid());
  PERFORM public.create_service_request('test-'||r,'call_waiter',NULL);
  BEGIN
    PERFORM public.create_service_request('test-'||r,'call_waiter',NULL);
    RAISE EXCEPTION 'Expected waiter cooldown';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT IN ('REQUEST_COOLDOWN','COOLDOWN') THEN RAISE; END IF; END;
  SELECT id INTO s FROM public.table_sessions WHERE table_id=t AND closed_at IS NULL;
  UPDATE public.table_sessions SET last_activity_at=now()-interval '3 hours 1 second' WHERE id=s;
  PERFORM public._current_session(t);
  IF EXISTS(SELECT 1 FROM public.table_sessions WHERE id=s AND closed_at IS NULL) THEN RAISE EXCEPTION 'Session not expired'; END IF;
  IF EXISTS(SELECT 1 FROM public.service_requests WHERE table_id=t AND status='open') THEN RAISE EXCEPTION 'Expired requests remain open'; END IF;
  UPDATE public.restaurant_members SET role='waiter' WHERE restaurant_id=r AND user_id=u;
  BEGIN
    PERFORM public.set_ordering_enabled(r,false); RAISE EXCEPTION 'Expected waiter pause denial';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'FORBIDDEN' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_item_availability(m,false); RAISE EXCEPTION 'Expected waiter availability denial';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'FORBIDDEN' THEN RAISE; END IF; END;
  UPDATE public.restaurant_members SET role='kitchen' WHERE restaurant_id=r AND user_id=u;
  PERFORM public.set_ordering_enabled(r,false); PERFORM public.set_item_availability(m,false);
  IF EXISTS(SELECT 1 FROM public.restaurants WHERE id=r AND ordering_enabled) OR EXISTS(SELECT 1 FROM public.menu_items WHERE id=m AND available) THEN RAISE EXCEPTION 'Kitchen controls failed'; END IF;
  IF has_function_privilege('anon','public._place_order_core(uuid,jsonb,uuid,uuid)','execute') OR has_function_privilege('authenticated','public._place_order_core(uuid,jsonb,uuid,uuid)','execute') THEN RAISE EXCEPTION 'Internal core exposed'; END IF;
  RAISE NOTICE 'Feature hardening regression checks passed';
END $$;
ROLLBACK;
