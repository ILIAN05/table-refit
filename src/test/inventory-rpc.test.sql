-- Run as a privileged database session; all fixtures are rolled back.
BEGIN;
DO $$
DECLARE
  r uuid := gen_random_uuid(); r2 uuid := gen_random_uuid(); u uuid := gen_random_uuid();
  cat uuid; m uuid; a uuid; b uuid; foreign_item uuid; archived_item uuid;
  before_stock numeric; actual numeric; lines jsonb;
BEGIN
  INSERT INTO public.restaurants(id,name) VALUES(r,'Inventory RPC test'),(r2,'Other inventory test');
  INSERT INTO public.restaurant_members(restaurant_id,user_id,role) VALUES(r,u,'manager');
  PERFORM set_config('request.jwt.claim.sub',u::text,true);
  INSERT INTO public.menu_categories(restaurant_id,name) VALUES(r,'Test') RETURNING id INTO cat;
  INSERT INTO public.menu_items(restaurant_id,category_id,name,price) VALUES(r,cat,'Test',10) RETURNING id INTO m;
  INSERT INTO public.inventory_items(restaurant_id,name) VALUES(r2,'Foreign') RETURNING id INTO foreign_item;
  a := public.save_inventory_item(r,NULL,'{"name":"  Flour  ","unit":" kg ","low_stock_threshold":0,"initial_stock":5}');
  IF NOT EXISTS(SELECT 1 FROM public.inventory_items WHERE id=a AND name='Flour' AND unit='kg' AND current_stock=5 AND low_stock_threshold=0) THEN RAISE EXCEPTION 'create/trim failed'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.stock_movements WHERE inventory_item_id=a AND delta=5 AND reason='delivery' AND note='Beginvoorraad' AND created_by=u) THEN RAISE EXCEPTION 'initial movement failed'; END IF;
  b := public.save_inventory_item(r,NULL,'{"name":"Zero","unit":"st","low_stock_threshold":0}');
  IF NOT EXISTS(SELECT 1 FROM public.inventory_items WHERE id=b AND current_stock=0) THEN RAISE EXCEPTION 'default stock failed'; END IF;
  IF EXISTS(SELECT 1 FROM public.stock_movements WHERE inventory_item_id=b) THEN RAISE EXCEPTION 'zero initial movement failed'; END IF;
  PERFORM public.save_inventory_item(r2,a,'{"name":"Updated","unit":"kg","low_stock_threshold":2,"initial_stock":999,"current_stock":999}');
  IF NOT EXISTS(SELECT 1 FROM public.inventory_items WHERE id=a AND restaurant_id=r AND current_stock=5 AND low_stock_threshold=2) THEN RAISE EXCEPTION 'update stock/row restaurant failed'; END IF;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,'{"name":" ","unit":"kg","low_stock_threshold":0}');
    RAISE EXCEPTION 'Expected required name';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_NAME' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name',repeat('x',61),'unit','kg','low_stock_threshold',0));
    RAISE EXCEPTION 'Expected 61 char name';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'TEXT_TOO_LONG' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','','low_stock_threshold',0));
    RAISE EXCEPTION 'Expected required unit';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_UNIT' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','xxxxxxxxxxxxxxxx','low_stock_threshold',0));
    RAISE EXCEPTION 'Expected 16 char unit';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_UNIT' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','kg','low_stock_threshold','-1'));
    RAISE EXCEPTION 'Expected threshold -1';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_THRESHOLD' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','kg','low_stock_threshold','invalid'));
    RAISE EXCEPTION 'Expected threshold invalid';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_THRESHOLD' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','kg','low_stock_threshold','NaN'));
    RAISE EXCEPTION 'Expected threshold NaN';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_THRESHOLD' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','kg','low_stock_threshold',0,'initial_stock','-1'));
    RAISE EXCEPTION 'Expected stock -1';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_STOCK' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','kg','low_stock_threshold',0,'initial_stock','invalid'));
    RAISE EXCEPTION 'Expected stock invalid';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_STOCK' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,jsonb_build_object('name','Valid','unit','kg','low_stock_threshold',0,'initial_stock','NaN'));
    RAISE EXCEPTION 'Expected stock NaN';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_STOCK' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.save_inventory_item(r,gen_random_uuid(),'{}');
    RAISE EXCEPTION 'Expected missing inventory';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'NOT_FOUND' THEN RAISE; END IF; END;
  PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion',1000)));
  IF NOT EXISTS(SELECT 1 FROM public.recipe_lines WHERE menu_item_id=m AND inventory_item_id=a AND quantity_per_portion=1000) THEN RAISE EXCEPTION 'recipe upper bound failed'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.menu_items WHERE id=m AND sold_out) THEN RAISE EXCEPTION 'sold out recomputation failed'; END IF;
  BEGIN
    PERFORM public.archive_inventory_item(a,true);
    RAISE EXCEPTION 'Expected archive referenced item';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'IN_USE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion','0')));
    RAISE EXCEPTION 'Expected recipe quantity 0';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion','-1')));
    RAISE EXCEPTION 'Expected recipe quantity -1';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion','1000.001')));
    RAISE EXCEPTION 'Expected recipe quantity 1000.001';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion','invalid')));
    RAISE EXCEPTION 'Expected recipe quantity invalid';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion','NaN')));
    RAISE EXCEPTION 'Expected recipe quantity NaN';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,NULL);
    RAISE EXCEPTION 'Expected null recipe';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,'{}');
    RAISE EXCEPTION 'Expected nonarray recipe';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion',1),jsonb_build_object('inventory_item_id',a,'quantity_per_portion',2)));
    RAISE EXCEPTION 'Expected duplicate inventory';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',foreign_item,'quantity_per_portion',1)));
    RAISE EXCEPTION 'Expected foreign inventory';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',gen_random_uuid(),'quantity_per_portion',1)));
    RAISE EXCEPTION 'Expected missing inventory';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  IF (SELECT count(*) FROM public.recipe_lines WHERE menu_item_id=m) <> 1 THEN RAISE EXCEPTION 'invalid recipe replaced valid lines'; END IF;
  PERFORM public.set_recipe_lines(m,'[]');
  IF EXISTS(SELECT 1 FROM public.recipe_lines WHERE menu_item_id=m) THEN RAISE EXCEPTION 'empty recipe failed'; END IF;
  IF EXISTS(SELECT 1 FROM public.menu_items WHERE id=m AND sold_out) THEN RAISE EXCEPTION 'empty recipe sold out failed'; END IF;
  PERFORM public.archive_inventory_item(b,true);
  BEGIN
    PERFORM public.save_inventory_item(r,b,'{}');
    RAISE EXCEPTION 'Expected edit archived';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'ARCHIVED' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.record_stock_movement(b,1,'delivery');
    RAISE EXCEPTION 'Expected move archived';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'ARCHIVED' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,jsonb_build_array(jsonb_build_object('inventory_item_id',b,'quantity_per_portion',1)));
    RAISE EXCEPTION 'Expected recipe archived inventory';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  PERFORM public.archive_inventory_item(b,false);
  IF EXISTS(SELECT 1 FROM public.inventory_items WHERE id=b AND archived_at IS NOT NULL) THEN RAISE EXCEPTION 'restore failed'; END IF;
  UPDATE public.menu_items SET archived_at=now() WHERE id=m;
  BEGIN
    PERFORM public.set_recipe_lines(m,'[]');
    RAISE EXCEPTION 'Expected archived menu item';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'NOT_FOUND' THEN RAISE; END IF; END;
  UPDATE public.menu_items SET archived_at=NULL WHERE id=m;
  BEGIN
    PERFORM public.set_recipe_lines(gen_random_uuid(),'[]');
    RAISE EXCEPTION 'Expected missing menu item';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'NOT_FOUND' THEN RAISE; END IF; END;
  lines := '[]';
  FOR i IN 1..20 LOOP
    archived_item := public.save_inventory_item(r,NULL,jsonb_build_object('name','Ingredient '||i,'unit','st','low_stock_threshold',0));
    lines := lines || jsonb_build_array(jsonb_build_object('inventory_item_id',archived_item,'quantity_per_portion',1));
  END LOOP;
  PERFORM public.set_recipe_lines(m,lines);
  IF (SELECT count(*) FROM public.recipe_lines WHERE menu_item_id=m) <> 20 THEN RAISE EXCEPTION '20 lines failed'; END IF;
  BEGIN
    PERFORM public.set_recipe_lines(m,lines||jsonb_build_array(jsonb_build_object('inventory_item_id',a,'quantity_per_portion',1)));
    RAISE EXCEPTION 'Expected 21 lines';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_RECIPE' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.record_stock_movement(a,-6,'manual_correction');
    RAISE EXCEPTION 'Expected negative stock';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'NEGATIVE_STOCK' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.record_stock_movement(a,1,'delivery',repeat('x',201));
    RAISE EXCEPTION 'Expected 201 char note';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'TEXT_TOO_LONG' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.record_stock_movement(a,0,'delivery');
    RAISE EXCEPTION 'Expected zero delta';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_REQUEST' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.record_stock_movement(a,1,'order');
    RAISE EXCEPTION 'Expected restricted reason';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'INVALID_REQUEST' THEN RAISE; END IF; END;
  PERFORM public.record_stock_movement(a,-5,'manual_correction',repeat('x',200));
  IF NOT EXISTS(SELECT 1 FROM public.inventory_items WHERE id=a AND current_stock=0) THEN RAISE EXCEPTION 'zero stock boundary failed'; END IF;
  UPDATE public.restaurant_members SET role='waiter' WHERE restaurant_id=r AND user_id=u;
  BEGIN
    PERFORM public.save_inventory_item(r,NULL,'{}');
    RAISE EXCEPTION 'Expected waiter save';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'FORBIDDEN' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.archive_inventory_item(a,true);
    RAISE EXCEPTION 'Expected waiter archive';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'FORBIDDEN' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.set_recipe_lines(m,'[]');
    RAISE EXCEPTION 'Expected waiter recipe';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'FORBIDDEN' THEN RAISE; END IF; END;
  BEGIN
    PERFORM public.record_stock_movement(a,1,'delivery');
    RAISE EXCEPTION 'Expected waiter movement';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'FORBIDDEN' THEN RAISE; END IF; END;
  RAISE NOTICE 'Inventory RPC regression checks passed';
END $$;
ROLLBACK;
