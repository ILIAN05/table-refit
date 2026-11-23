-- Privileged session only. Every fixture and change is rolled back.
BEGIN;
DO $$
DECLARE
  r uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  m uuid := gen_random_uuid(); inv uuid := gen_random_uuid();
  before_tid tid; after_tid tid;
BEGIN
  INSERT INTO public.restaurants(id,name) VALUES(r,'Performance regression fixture');
  INSERT INTO public.menu_categories(id,restaurant_id,name) VALUES(c,r,'Test');
  INSERT INTO public.menu_items(id,restaurant_id,category_id,name,price) VALUES(m,r,c,'Test',1);
  SELECT ctid INTO before_tid FROM public.menu_items WHERE id=m;
  FOR i IN 1..10 LOOP PERFORM public._recompute_sold_out(m); END LOOP;
  SELECT ctid INTO after_tid FROM public.menu_items WHERE id=m;
  IF before_tid IS DISTINCT FROM after_tid THEN RAISE EXCEPTION 'Unchanged availability rewrote a menu row'; END IF;

  INSERT INTO public.inventory_items(id,restaurant_id,name,current_stock) VALUES(inv,r,'Test',20);
  INSERT INTO public.recipe_lines(restaurant_id,menu_item_id,inventory_item_id,quantity_per_portion)
    VALUES(r,m,inv,2);
  SELECT ctid INTO before_tid FROM public.menu_items WHERE id=m;
  UPDATE public.inventory_items SET current_stock=19 WHERE id=inv;
  SELECT ctid INTO after_tid FROM public.menu_items WHERE id=m;
  IF before_tid IS DISTINCT FROM after_tid THEN RAISE EXCEPTION 'In-stock movement rewrote availability'; END IF;

  UPDATE public.inventory_items SET current_stock=1 WHERE id=inv;
  IF NOT (SELECT sold_out FROM public.menu_items WHERE id=m) THEN RAISE EXCEPTION 'Insufficient stock must mark sold out'; END IF;
  SELECT ctid INTO before_tid FROM public.menu_items WHERE id=m;
  UPDATE public.inventory_items SET current_stock=0 WHERE id=inv;
  SELECT ctid INTO after_tid FROM public.menu_items WHERE id=m;
  IF before_tid IS DISTINCT FROM after_tid THEN RAISE EXCEPTION 'Already sold-out movement rewrote availability'; END IF;

  UPDATE public.inventory_items SET current_stock=2 WHERE id=inv;
  IF (SELECT sold_out FROM public.menu_items WHERE id=m) THEN RAISE EXCEPTION 'Exact portion boundary must restore availability'; END IF;
  UPDATE public.inventory_items SET current_stock=0 WHERE id=inv;
  DELETE FROM public.recipe_lines WHERE menu_item_id=m;
  IF (SELECT sold_out FROM public.menu_items WHERE id=m) THEN RAISE EXCEPTION 'Removing recipe must restore untracked item'; END IF;
  IF has_function_privilege('anon','public._recompute_sold_out(uuid)','EXECUTE')
    OR has_function_privilege('authenticated','public._recompute_sold_out(uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'Internal availability function must remain inaccessible';
  END IF;
END $$;
ROLLBACK;