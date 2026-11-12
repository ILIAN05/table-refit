-- Run with a privileged database session; no fixtures survive ROLLBACK.
BEGIN;
CREATE FUNCTION pg_temp.expect_error(p_sql text,p_error text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql;
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM=p_error THEN RETURN; END IF;
    RAISE;
  END;
  RAISE EXCEPTION 'Expected %, statement succeeded: %',p_error,p_sql;
END $$;
DO $$
DECLARE
  admin_id uuid:=gen_random_uuid(); owner_id uuid:=gen_random_uuid(); manager_id uuid:=gen_random_uuid();
  waiter_id uuid:=gen_random_uuid(); kitchen_id uuid:=gen_random_uuid(); extra_id uuid:=gen_random_uuid();
  missing_id uuid:=gen_random_uuid(); r uuid; other_r uuid; t uuid; cat uuid; item uuid; inv uuid;
  member_id uuid; owner_member uuid; manager_member uuid; token text; settings jsonb; result jsonb; before_context jsonb;
  request_id uuid:=gen_random_uuid(); payload jsonb; first_order jsonb; x jsonb; idx int; status_value text;
BEGIN
  IF EXISTS(SELECT 1 FROM public.restaurants WHERE account_status<>'active') THEN RAISE EXCEPTION 'Existing restaurants were not activated'; END IF;
  INSERT INTO auth.users(id,email,last_sign_in_at) VALUES
    (admin_id,'phase5c-admin@example.invalid',now()),(owner_id,'phase5c-owner@example.invalid',now()),
    (manager_id,'phase5c-manager@example.invalid',NULL),(waiter_id,'phase5c-waiter@example.invalid',NULL),
    (kitchen_id,'phase5c-kitchen@example.invalid',NULL),(extra_id,'phase5c-extra@example.invalid',NULL);
  INSERT INTO public.platform_admins(user_id) VALUES(admin_id);
  PERFORM set_config('request.jwt.claim.sub',owner_id::text,true);
  IF public.is_platform_admin() THEN RAISE EXCEPTION 'Non-admin recognised as admin'; END IF;
  PERFORM pg_temp.expect_error('SELECT public.admin_list_restaurants()','FORBIDDEN');
  PERFORM pg_temp.expect_error(format('SELECT public.admin_create_restaurant(%L,%L)','Test',owner_id),'FORBIDDEN');
  PERFORM pg_temp.expect_error(format('SELECT public.admin_set_account_status(%L,%L)',missing_id,'active'),'FORBIDDEN');
  PERFORM set_config('request.jwt.claim.sub',admin_id::text,true);
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Admin not recognised'; END IF;
  FOREACH status_value IN ARRAY ARRAY['',repeat('x',81)] LOOP
    PERFORM pg_temp.expect_error(format('SELECT public.admin_create_restaurant(%L,%L)',status_value,owner_id),'INVALID_NAME');
  END LOOP;
  PERFORM pg_temp.expect_error(format('SELECT public.admin_create_restaurant(%L,%L)','Test',missing_id),'USER_NOT_FOUND');
  r:=public.admin_create_restaurant('  Phase5c test  ',owner_id);
  IF NOT EXISTS(SELECT 1 FROM public.restaurants WHERE id=r AND name='Phase5c test' AND account_status='trial' AND NOT is_demo AND require_first_order_confirmation) THEN RAISE EXCEPTION 'Creation defaults'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.restaurant_members WHERE restaurant_id=r AND user_id=owner_id AND role='owner') THEN RAISE EXCEPTION 'Owner missing'; END IF;
  INSERT INTO public.restaurants(name) VALUES('Phase5c default') RETURNING id INTO other_r;
  IF (SELECT account_status FROM public.restaurants WHERE id=other_r)<>'trial' THEN RAISE EXCEPTION 'Trial default'; END IF;
  PERFORM pg_temp.expect_error(format('SELECT public.admin_set_account_status(%L,%L)',r,'invalid'),'INVALID_STATUS');
  PERFORM pg_temp.expect_error(format('SELECT public.admin_set_account_status(%L,%L)',missing_id,'active'),'NOT_FOUND');
  FOREACH status_value IN ARRAY ARRAY['active','suspended','trial'] LOOP
    PERFORM public.admin_set_account_status(r,status_value);
    IF (SELECT account_status FROM public.restaurants WHERE id=r)<>status_value THEN RAISE EXCEPTION 'Status update'; END IF;
  END LOOP;
  IF public.admin_find_user_id('PHASE5C-OWNER@EXAMPLE.INVALID') IS DISTINCT FROM owner_id THEN RAISE EXCEPTION 'Case-insensitive email lookup'; END IF;
  IF public.admin_find_user_id('phase5c-missing@example.invalid') IS NOT NULL THEN RAISE EXCEPTION 'Missing email lookup'; END IF;
  PERFORM pg_temp.expect_error(format('UPDATE public.restaurants SET account_status=%L WHERE id=%L','bad',r),'new row for relation "restaurants" violates check constraint "restaurants_account_status_check"');
  PERFORM set_config('request.jwt.claim.sub',owner_id::text,true);
  PERFORM public.add_restaurant_member(r,manager_id,'manager');
  PERFORM public.add_restaurant_member(r,waiter_id,'waiter');
  PERFORM public.add_restaurant_member(r,kitchen_id,'kitchen');
  PERFORM pg_temp.expect_error(format('SELECT public.add_restaurant_member(%L,%L,%L)',r,missing_id,'waiter'),'USER_NOT_FOUND');
  PERFORM pg_temp.expect_error(format('SELECT public.add_restaurant_member(%L,%L,%L)',r,waiter_id,'waiter'),'MEMBER_EXISTS');
  SELECT id INTO owner_member FROM public.restaurant_members WHERE restaurant_id=r AND user_id=owner_id;
  SELECT id INTO manager_member FROM public.restaurant_members WHERE restaurant_id=r AND user_id=manager_id;
  SELECT id INTO member_id FROM public.restaurant_members WHERE restaurant_id=r AND user_id=waiter_id;
  PERFORM pg_temp.expect_error(format('SELECT public.set_member_role(%L,%L)',owner_member,'waiter'),'LAST_OWNER');
  PERFORM pg_temp.expect_error(format('SELECT public.remove_restaurant_member(%L)',owner_member),'LAST_OWNER');
  PERFORM pg_temp.expect_error(format('SELECT public.set_member_role(%L,%L)',missing_id,'waiter'),'NOT_FOUND');
  PERFORM pg_temp.expect_error(format('SELECT public.remove_restaurant_member(%L)',missing_id),'NOT_FOUND');
  PERFORM set_config('request.jwt.claim.sub',manager_id::text,true);
  PERFORM public.add_restaurant_member(r,extra_id,'kitchen');
  PERFORM pg_temp.expect_error(format('SELECT public.add_restaurant_member(%L,%L,%L)',r,missing_id,'owner'),'FORBIDDEN');
  PERFORM public.set_member_role(member_id,'kitchen');
  IF (SELECT role FROM public.restaurant_members WHERE id=member_id)<>'kitchen' THEN RAISE EXCEPTION 'Manager permitted role update'; END IF;
  PERFORM pg_temp.expect_error(format('SELECT public.set_member_role(%L,%L)',member_id,'manager'),'FORBIDDEN');
  PERFORM pg_temp.expect_error(format('SELECT public.set_member_role(%L,%L)',owner_member,'waiter'),'FORBIDDEN');
  PERFORM pg_temp.expect_error(format('SELECT public.remove_restaurant_member(%L)',manager_member),'FORBIDDEN');
  PERFORM public.remove_restaurant_member(member_id);
  IF EXISTS(SELECT 1 FROM public.restaurant_members WHERE id=member_id) THEN RAISE EXCEPTION 'Manager removal'; END IF;
  result:=public.get_restaurant_members(r);
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(result) a WHERE a->>'user_id'=owner_id::text AND a->>'email'='phase5c-owner@example.invalid' AND a->>'status'='active') THEN RAISE EXCEPTION 'Active member response'; END IF;
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(result) a WHERE a->>'user_id'=manager_id::text AND a->>'status'='invited') THEN RAISE EXCEPTION 'Invited member response'; END IF;
  PERFORM set_config('request.jwt.claim.sub',kitchen_id::text,true);
  PERFORM pg_temp.expect_error(format('SELECT public.get_restaurant_members(%L)',r),'FORBIDDEN');
  PERFORM pg_temp.expect_error(format('SELECT public.add_restaurant_member(%L,%L,%L)',r,missing_id,'waiter'),'FORBIDDEN');
  PERFORM set_config('request.jwt.claim.sub',owner_id::text,true);
  PERFORM public.add_restaurant_member(r,waiter_id,'owner');
  SELECT id INTO member_id FROM public.restaurant_members WHERE restaurant_id=r AND user_id=waiter_id;
  PERFORM public.set_member_role(member_id,'manager');
  PERFORM public.remove_restaurant_member(member_id);
  FOR idx IN 1..46 LOOP
    INSERT INTO public.restaurant_members(restaurant_id,user_id,role) VALUES(r,gen_random_uuid(),'waiter');
  END LOOP;
  IF (SELECT count(*) FROM public.restaurant_members WHERE restaurant_id=r)<>50 THEN RAISE EXCEPTION 'Fixture membership count'; END IF;
  PERFORM pg_temp.expect_error(format('SELECT public.add_restaurant_member(%L,%L,%L)',r,waiter_id,'waiter'),'MEMBER_LIMIT');
  INSERT INTO public.tables(restaurant_id,number) VALUES(r,1) RETURNING id,qr_token INTO t,token;
  INSERT INTO public.tables(restaurant_id,number,active) VALUES(r,2,false);
  SELECT to_jsonb(a) INTO settings FROM public.restaurants a WHERE id=r;
  before_context:=public.get_table_context(token);
  IF before_context#>'{restaurant,brand_color}' IS DISTINCT FROM 'null'::jsonb THEN RAISE EXCEPTION 'Context null color'; END IF;
  PERFORM public.update_restaurant_settings(r,settings||'{"brand_color":"#aAbB09"}');
  IF (SELECT brand_color FROM public.restaurants WHERE id=r)<>'#aAbB09' THEN RAISE EXCEPTION 'Valid color'; END IF;
  IF (public.get_table_context(token)#>>'{restaurant,brand_color}')<>'#aAbB09' THEN RAISE EXCEPTION 'Context color'; END IF;
  IF public.get_table_context(token)#-'{restaurant,brand_color}' IS DISTINCT FROM before_context#-'{restaurant,brand_color}' THEN RAISE EXCEPTION 'Other context fields changed'; END IF;
  PERFORM public.update_restaurant_settings(r,settings-'brand_color');
  IF (SELECT brand_color FROM public.restaurants WHERE id=r)<>'#aAbB09' THEN RAISE EXCEPTION 'Absent color not preserved'; END IF;
  FOR x IN SELECT value FROM jsonb_array_elements('["#fff","#GG0000"," #123456",123,false,{},[]]') LOOP
    PERFORM pg_temp.expect_error(format('SELECT public.update_restaurant_settings(%L,%L::jsonb)',r,settings||jsonb_build_object('brand_color',x)),'INVALID_COLOR');
  END LOOP;
  PERFORM public.update_restaurant_settings(r,settings||'{"brand_color":""}');
  IF (SELECT brand_color FROM public.restaurants WHERE id=r) IS NOT NULL THEN RAISE EXCEPTION 'Empty color not cleared'; END IF;
  PERFORM public.update_restaurant_settings(r,settings||'{"brand_color":"#123456"}');
  PERFORM public.update_restaurant_settings(r,settings||'{"brand_color":null}');
  IF (SELECT brand_color FROM public.restaurants WHERE id=r) IS NOT NULL THEN RAISE EXCEPTION 'Null color not cleared'; END IF;
  -- Staff skips opening hours, but suspension and pause still apply.
  INSERT INTO public.menu_categories(restaurant_id,name) VALUES(r,'Test') RETURNING id INTO cat;
  INSERT INTO public.menu_items(restaurant_id,category_id,name,price) VALUES(r,cat,'Test',10) RETURNING id INTO item;
  INSERT INTO public.inventory_items(restaurant_id,name,unit,current_stock,low_stock_threshold) VALUES(r,'Test','unit',10,0) RETURNING id INTO inv;
  INSERT INTO public.recipe_lines(restaurant_id,menu_item_id,inventory_item_id,quantity_per_portion) VALUES(r,item,inv,1);
  payload:=jsonb_build_array(jsonb_build_object('menu_item_id',item,'quantity',1));
  first_order:=public.staff_place_order(t,payload,request_id);
  result:=public.staff_place_order(t,payload,request_id);
  IF result->>'duplicate'<>'true' OR result->>'order_id'<>first_order->>'order_id' THEN RAISE EXCEPTION 'Idempotency changed'; END IF;
  IF (SELECT current_stock FROM public.inventory_items WHERE id=inv)<>9 THEN RAISE EXCEPTION 'Stock changed on duplicate'; END IF;
  UPDATE public.restaurants SET account_status='suspended' WHERE id=r;
  PERFORM pg_temp.expect_error(format('SELECT public.get_table_context(%L)',token),'RESTAURANT_SUSPENDED');
  PERFORM pg_temp.expect_error(format('SELECT public.get_menu(%L)',token),'RESTAURANT_SUSPENDED');
  PERFORM pg_temp.expect_error(format('SELECT public.place_order(%L,%L::jsonb,%L)',token,payload,gen_random_uuid()),'RESTAURANT_SUSPENDED');
  PERFORM pg_temp.expect_error(format('SELECT public.staff_place_order(%L,%L::jsonb,%L)',t,payload,gen_random_uuid()),'RESTAURANT_SUSPENDED');
  PERFORM pg_temp.expect_error('SELECT public.get_table_context(''phase5c-invalid-token'')','INVALID_TOKEN');
  UPDATE public.restaurants SET account_status='active',ordering_enabled=false WHERE id=r;
  PERFORM pg_temp.expect_error(format('SELECT public.staff_place_order(%L,%L::jsonb,%L)',t,payload,gen_random_uuid()),'ORDERING_PAUSED');
  UPDATE public.restaurants SET ordering_enabled=true WHERE id=r;
  PERFORM pg_temp.expect_error(format('SELECT public.place_order(%L,%L::jsonb,%L)',token,payload,gen_random_uuid()),'RESTAURANT_CLOSED');
  PERFORM set_config('request.jwt.claim.sub',admin_id::text,true);
  result:=public.admin_list_restaurants();
  SELECT value INTO x FROM jsonb_array_elements(result) WHERE value->>'id'=r::text;
  IF x->>'active_table_count'<>'1' OR x->>'orders_last_30_days'<>'1' OR x->>'account_status'<>'active' OR x->'owner_emails'<>'["phase5c-owner@example.invalid"]'::jsonb THEN RAISE EXCEPTION 'Admin counts and owners'; END IF;
  IF EXISTS(SELECT 1 FROM (SELECT value->>'name' AS name,lag(value->>'name') OVER (ORDER BY ord) AS previous FROM jsonb_array_elements(result) WITH ORDINALITY a(value,ord)) a WHERE previous>name) THEN RAISE EXCEPTION 'Admin name sorting'; END IF;
END $$;
DO $$
DECLARE sig text; role_name text;
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.platform_admins'::regclass) THEN RAISE EXCEPTION 'Admin RLS missing'; END IF;
  IF EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='platform_admins') THEN RAISE EXCEPTION 'Admin policies exist'; END IF;
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF has_table_privilege(role_name,'public.platform_admins','SELECT,INSERT,UPDATE,DELETE') THEN RAISE EXCEPTION 'Admin table exposed'; END IF;
    IF has_table_privilege(role_name,'public.restaurant_members','INSERT,UPDATE,DELETE') THEN RAISE EXCEPTION 'Membership direct writes'; END IF;
    IF has_function_privilege(role_name,'public.admin_find_user_id(text)','EXECUTE') THEN RAISE EXCEPTION 'Email lookup exposed'; END IF;
    IF has_function_privilege(role_name,'public.create_restaurant(text)','EXECUTE') THEN RAISE EXCEPTION 'Legacy creation exposed'; END IF;
    IF has_function_privilege(role_name,'public._place_order_core(uuid,jsonb,uuid,uuid)','EXECUTE') THEN RAISE EXCEPTION 'Order core exposed'; END IF;
  END LOOP;
  IF NOT has_function_privilege('service_role','public.admin_find_user_id(text)','EXECUTE') THEN RAISE EXCEPTION 'Service lookup unavailable'; END IF;
  FOREACH sig IN ARRAY ARRAY['is_platform_admin()','admin_list_restaurants()','admin_create_restaurant(text,uuid)',
    'admin_set_account_status(uuid,text)','get_restaurant_members(uuid)','add_restaurant_member(uuid,uuid,public.member_role)',
    'set_member_role(uuid,public.member_role)','remove_restaurant_member(uuid)'] LOOP
    IF has_function_privilege('anon','public.'||sig,'EXECUTE') OR NOT has_function_privilege('authenticated','public.'||sig,'EXECUTE') THEN RAISE EXCEPTION 'Wrong RPC grants: %',sig; END IF;
    IF NOT (SELECT prosecdef AND proconfig @> ARRAY['search_path=public'] FROM pg_proc WHERE oid=('public.'||sig)::regprocedure) THEN RAISE EXCEPTION 'Unsafe RPC definition: %',sig; END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname='public' AND tablename='restaurant_members')<>1 OR NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='restaurant_members' AND policyname='members read members') THEN RAISE EXCEPTION 'Membership policies'; END IF;
  IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.restaurant_members'::regclass AND tgfoid='public._protect_last_owner()'::regprocedure AND tgenabled<>'D') THEN RAISE EXCEPTION 'Last owner trigger missing'; END IF;
END $$;
ROLLBACK;
