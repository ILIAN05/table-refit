-- Privileged session only; fixtures and all queue mutations are rolled back.
BEGIN;
DO $$
DECLARE
  r uuid := gen_random_uuid(); other_r uuid := gen_random_uuid(); u uuid := gen_random_uuid();
  t uuid; s uuid; cat uuid; item uuid; oid uuid; manual_id uuid; cancelled_id uuid;
  result jsonb; connection_id uuid; actual integer;
BEGIN
  INSERT INTO public.restaurants(id,name) VALUES(r,'POS queue test'),(other_r,'Other POS test');
  INSERT INTO public.restaurant_members(restaurant_id,user_id,role) VALUES(r,u,'manager');
  PERFORM set_config('request.jwt.claim.sub',u::text,true);
  BEGIN
    PERFORM public.set_pos_connection(other_r,'mock','{}',true);
    RAISE EXCEPTION 'Expected FORBIDDEN';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'FORBIDDEN' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_pos_connection(r,'Bad Provider','{}',true);
    RAISE EXCEPTION 'Expected INVALID_PROVIDER';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_PROVIDER' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_pos_connection(r,'mock','[]',true);
    RAISE EXCEPTION 'Expected INVALID_CONFIG';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_CONFIG' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_pos_connection(r,'mock',jsonb_build_object('x',repeat('a',2039)),true);
    RAISE EXCEPTION 'Expected 2048-byte config rejection';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_CONFIG' THEN RAISE; END IF; END;
  PERFORM public.set_pos_connection(r,'manual','{}',true);
  SELECT id INTO connection_id FROM public.pos_connections WHERE restaurant_id=r;
  INSERT INTO public.tables(restaurant_id,number) VALUES(r,1) RETURNING id INTO t;
  INSERT INTO public.table_sessions(restaurant_id,table_id) VALUES(r,t) RETURNING id INTO s;
  INSERT INTO public.menu_categories(restaurant_id,name) VALUES(r,'Test') RETURNING id INTO cat;
  INSERT INTO public.menu_items(restaurant_id,category_id,name,price) VALUES(r,cat,'Test dish',12) RETURNING id INTO item;
  INSERT INTO public.orders(restaurant_id,session_id,table_id,round_number,client_request_id)
  VALUES(r,s,t,1,gen_random_uuid()) RETURNING id INTO manual_id;
  IF EXISTS(SELECT 1 FROM public.orders WHERE id=manual_id AND (pos_push_status IS NOT NULL OR pos_next_attempt_at IS NOT NULL OR pos_push_attempts<>0)) THEN RAISE EXCEPTION 'Manual queue defaults failed'; END IF;
  PERFORM public.set_pos_connection(r,'mock','{"mode":"test"}',true);
  IF NOT EXISTS(SELECT 1 FROM public.pos_connections WHERE id=connection_id AND provider='mock') THEN RAISE EXCEPTION 'Upsert identity failed'; END IF;
  INSERT INTO public.orders(restaurant_id,session_id,table_id,round_number,client_request_id)
  VALUES(r,s,t,2,gen_random_uuid()) RETURNING id INTO oid;
  IF NOT EXISTS(SELECT 1 FROM public.orders WHERE id=oid AND pos_push_status='pending' AND pos_next_attempt_at=now() AND pos_push_attempts=0) THEN RAISE EXCEPTION 'Active queue defaults failed'; END IF;
  INSERT INTO public.order_items(restaurant_id,order_id,menu_item_id,name_snapshot,quantity,unit_price,note,options)
  VALUES(r,oid,item,'Original dish',2,12,'No salt','[]');
  INSERT INTO public.orders(restaurant_id,session_id,table_id,round_number,client_request_id,status)
  VALUES(r,s,t,3,gen_random_uuid(),'cancelled') RETURNING id INTO cancelled_id;
  result := public.claim_pos_orders(r,1);
  IF jsonb_array_length(result->'orders')<>1 OR result#>>'{orders,0,id}'<>oid::text OR result#>>'{orders,0,attempt}'<>'1' OR result#>>'{orders,0,table_number}'<>'1' OR result#>>'{orders,0,items,0,name}'<>'Original dish' OR result#>>'{orders,0,items,0,quantity}'<>'2' THEN RAISE EXCEPTION 'Claim payload failed'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.orders WHERE id=oid AND pos_next_attempt_at=now()+interval '2 minutes' AND pos_push_attempts=1) THEN RAISE EXCEPTION 'Two-minute lease failed'; END IF;
  IF jsonb_array_length(public.claim_pos_orders(r)->'orders')<>0 THEN RAISE EXCEPTION 'Duplicate or cancelled claim'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.orders WHERE id=cancelled_id AND pos_push_attempts=0) THEN RAISE EXCEPTION 'Cancelled order claimed'; END IF;
  UPDATE public.orders SET pos_next_attempt_at=now()-interval '1 second' WHERE id=oid;
  result := public.claim_pos_orders(r);
  IF result#>>'{orders,0,attempt}'<>'2' THEN RAISE EXCEPTION 'Retry attempt failed'; END IF;
  PERFORM public.set_pos_connection(r,'mock','{}',false);
  UPDATE public.orders SET pos_next_attempt_at=now()-interval '1 second' WHERE id=oid;
  result := public.claim_pos_orders(r);
  IF result<>'{"connection":null,"orders":[]}'::jsonb THEN RAISE EXCEPTION 'Inactive connection response'; END IF;
  SELECT pos_push_attempts INTO actual FROM public.orders WHERE id=oid;
  IF actual<>2 THEN RAISE EXCEPTION 'Inactive connection claimed'; END IF;
  result := public.get_staff_table_detail(t);
  IF NOT (result#>'{rounds,1}' ?& ARRAY['pos_push_status','pos_last_error']) OR result#>>'{session,opened_at}' IS NULL THEN RAISE EXCEPTION 'Detail fields failed'; END IF;
  result := public.get_staff_floor(r);
  IF NOT (result#>'{0,orders,1}' ?& ARRAY['pos_push_status','pos_last_error']) THEN RAISE EXCEPTION 'Floor fields failed'; END IF;
  BEGIN
    UPDATE public.orders SET pos_push_status='invalid' WHERE id=oid;
    RAISE EXCEPTION 'Expected status constraint';
  EXCEPTION WHEN check_violation THEN NULL; END;
  UPDATE public.orders SET pos_last_error=repeat('x',500) WHERE id=oid;
  BEGIN
    UPDATE public.orders SET pos_last_error=repeat('x',501) WHERE id=oid;
    RAISE EXCEPTION 'Expected 500-char error limit';
  EXCEPTION WHEN check_violation THEN NULL; END;
  IF has_function_privilege('anon','public.claim_pos_orders(uuid,integer)','EXECUTE') OR has_function_privilege('authenticated','public.claim_pos_orders(uuid,integer)','EXECUTE') OR NOT has_function_privilege('service_role','public.claim_pos_orders(uuid,integer)','EXECUTE') THEN RAISE EXCEPTION 'Claim permissions'; END IF;
  IF has_function_privilege('anon','public.set_pos_connection(uuid,text,jsonb,boolean)','EXECUTE') OR NOT has_function_privilege('authenticated','public.set_pos_connection(uuid,text,jsonb,boolean)','EXECUTE') THEN RAISE EXCEPTION 'Connection permissions'; END IF;
  IF has_table_privilege('authenticated','public.pos_connections','INSERT,UPDATE,DELETE') OR has_table_privilege('anon','public.pos_connections','INSERT,UPDATE,DELETE') THEN RAISE EXCEPTION 'Direct writes remain'; END IF;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname='public' AND tablename='pos_connections')<>1 THEN RAISE EXCEPTION 'Unexpected connection policies'; END IF;
END $$;
ROLLBACK;