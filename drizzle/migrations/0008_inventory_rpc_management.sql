ALTER TABLE public.inventory_items ADD COLUMN archived_at timestamptz;

DROP POLICY IF EXISTS "owner/manager insert" ON public.inventory_items;
DROP POLICY IF EXISTS "owner/manager update" ON public.inventory_items;
DROP POLICY IF EXISTS "owner/manager delete" ON public.inventory_items;
DROP POLICY IF EXISTS "owner/manager insert" ON public.recipe_lines;
DROP POLICY IF EXISTS "owner/manager update" ON public.recipe_lines;
DROP POLICY IF EXISTS "owner/manager delete" ON public.recipe_lines;
REVOKE INSERT, UPDATE, DELETE ON public.inventory_items, public.recipe_lines FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.save_inventory_item(p_restaurant_id uuid, p_id uuid, p_data jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_rest uuid := p_restaurant_id; v_old public.inventory_items; v_id uuid;
  v_name text; v_unit text; v_threshold numeric(12,3); v_stock numeric(12,3) := 0; v_numeric numeric;
BEGIN
  IF p_id IS NOT NULL THEN
    SELECT * INTO v_old FROM public.inventory_items WHERE id = p_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
    v_rest := v_old.restaurant_id;
  END IF;
  IF NOT public.has_role(v_rest, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF v_old.archived_at IS NOT NULL THEN RAISE EXCEPTION 'ARCHIVED'; END IF;
  v_name := NULLIF(btrim(p_data->>'name'), '');
  IF v_name IS NULL THEN RAISE EXCEPTION 'INVALID_NAME'; END IF;
  IF char_length(v_name) > 60 THEN RAISE EXCEPTION 'TEXT_TOO_LONG'; END IF;
  v_unit := NULLIF(btrim(p_data->>'unit'), '');
  IF v_unit IS NULL OR char_length(v_unit) > 15 THEN RAISE EXCEPTION 'INVALID_UNIT'; END IF;
  BEGIN
    v_numeric := (p_data->>'low_stock_threshold')::numeric;
    IF v_numeric IS NULL OR v_numeric < 0 OR v_numeric::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'INVALID_THRESHOLD'; END IF;
    v_threshold := v_numeric;
  EXCEPTION WHEN others THEN RAISE EXCEPTION 'INVALID_THRESHOLD'; END;
  IF p_id IS NULL THEN
    BEGIN
      v_numeric := COALESCE((p_data->>'initial_stock')::numeric, 0);
      IF v_numeric < 0 OR v_numeric::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'INVALID_STOCK'; END IF;
      v_stock := v_numeric;
    EXCEPTION WHEN others THEN RAISE EXCEPTION 'INVALID_STOCK'; END;
    INSERT INTO public.inventory_items (restaurant_id, name, unit, low_stock_threshold, current_stock)
    VALUES (v_rest, v_name, v_unit, v_threshold, v_stock) RETURNING id INTO v_id;
    IF v_stock > 0 THEN
      INSERT INTO public.stock_movements (restaurant_id, inventory_item_id, delta, reason, note, created_by)
      VALUES (v_rest, v_id, v_stock, 'delivery', 'Beginvoorraad', auth.uid());
    END IF;
  ELSE
    UPDATE public.inventory_items SET name = v_name, unit = v_unit, low_stock_threshold = v_threshold
    WHERE id = p_id RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.archive_inventory_item(p_id uuid, p_archived boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_item public.inventory_items;
BEGIN
  SELECT * INTO v_item FROM public.inventory_items WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_item.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_archived IS NULL THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  IF p_archived AND EXISTS (SELECT 1 FROM public.recipe_lines WHERE inventory_item_id = p_id) THEN RAISE EXCEPTION 'IN_USE'; END IF;
  UPDATE public.inventory_items SET archived_at = CASE WHEN p_archived THEN now() ELSE NULL END WHERE id = p_id;
END $$;

CREATE OR REPLACE FUNCTION public.set_recipe_lines(p_menu_item_id uuid, p_lines jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_item public.menu_items; v_line jsonb; v_ids uuid[] := '{}'; v_quantities numeric[] := '{}';
  v_id uuid; v_quantity numeric(12,3); v_numeric numeric; v_n integer;
BEGIN
  SELECT * INTO v_item FROM public.menu_items WHERE id = p_menu_item_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_item.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF v_item.archived_at IS NOT NULL THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF p_lines IS NULL OR jsonb_typeof(p_lines) <> 'array' THEN RAISE EXCEPTION 'INVALID_RECIPE'; END IF;
  IF jsonb_array_length(p_lines) > 20 THEN RAISE EXCEPTION 'INVALID_RECIPE'; END IF;
  FOR v_line IN SELECT value FROM jsonb_array_elements(p_lines) LOOP
    BEGIN
      IF jsonb_typeof(v_line) <> 'object' THEN RAISE EXCEPTION 'INVALID_RECIPE'; END IF;
      v_id := (v_line->>'inventory_item_id')::uuid;
      v_numeric := (v_line->>'quantity_per_portion')::numeric;
      IF v_id IS NULL OR v_id = ANY(v_ids) OR v_numeric IS NULL OR v_numeric <= 0 OR v_numeric > 1000
         OR v_numeric::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'INVALID_RECIPE'; END IF;
      v_quantity := v_numeric;
      IF v_quantity <= 0 THEN RAISE EXCEPTION 'INVALID_RECIPE'; END IF;
    EXCEPTION WHEN others THEN RAISE EXCEPTION 'INVALID_RECIPE'; END;
    v_ids := array_append(v_ids, v_id);
    v_quantities := array_append(v_quantities, v_quantity);
  END LOOP;
  -- Serialize recipe assignment with archiving and stock changes; lock in the same order as ordering.
  PERFORM 1 FROM public.inventory_items WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;
  SELECT count(*) INTO v_n FROM public.inventory_items
  WHERE id = ANY(v_ids) AND restaurant_id = v_item.restaurant_id AND archived_at IS NULL;
  IF v_n <> cardinality(v_ids) THEN RAISE EXCEPTION 'INVALID_RECIPE'; END IF;
  DELETE FROM public.recipe_lines WHERE menu_item_id = p_menu_item_id;
  INSERT INTO public.recipe_lines (restaurant_id, menu_item_id, inventory_item_id, quantity_per_portion)
  SELECT v_item.restaurant_id, p_menu_item_id, v_ids[n], v_quantities[n]
  FROM generate_subscripts(v_ids, 1) AS s(n);
END $$;

CREATE OR REPLACE FUNCTION public.record_stock_movement(p_inventory_item_id uuid, p_delta numeric, p_reason public.stock_reason, p_note text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_item public.inventory_items;
BEGIN
  SELECT * INTO v_item FROM public.inventory_items WHERE id = p_inventory_item_id FOR UPDATE;
  IF NOT FOUND OR NOT public.has_role(v_item.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF v_item.archived_at IS NOT NULL THEN RAISE EXCEPTION 'ARCHIVED'; END IF;
  IF p_reason NOT IN ('delivery','manual_correction') OR p_delta IS NULL OR p_delta = 0 THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  IF v_item.current_stock + p_delta < 0 THEN RAISE EXCEPTION 'NEGATIVE_STOCK'; END IF;
  IF char_length(p_note) > 200 THEN RAISE EXCEPTION 'TEXT_TOO_LONG'; END IF;
  UPDATE public.inventory_items SET current_stock = current_stock + p_delta WHERE id = p_inventory_item_id;
  INSERT INTO public.stock_movements (restaurant_id, inventory_item_id, delta, reason, created_by, note)
  VALUES (v_item.restaurant_id, p_inventory_item_id, p_delta, p_reason, auth.uid(), p_note);
END $$;

REVOKE ALL ON FUNCTION public.save_inventory_item(uuid,uuid,jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.archive_inventory_item(uuid,boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_recipe_lines(uuid,jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_stock_movement(uuid,numeric,public.stock_reason,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_inventory_item(uuid,uuid,jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.archive_inventory_item(uuid,boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_recipe_lines(uuid,jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_stock_movement(uuid,numeric,public.stock_reason,text) TO authenticated;