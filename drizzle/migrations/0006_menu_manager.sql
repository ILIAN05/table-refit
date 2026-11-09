ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS archived_at timestamptz;
ALTER TABLE public.menu_item_options ADD COLUMN IF NOT EXISTS archived_at timestamptz;

DROP POLICY IF EXISTS "owner/manager insert" ON public.menu_categories;
DROP POLICY IF EXISTS "owner/manager update" ON public.menu_categories;
DROP POLICY IF EXISTS "owner/manager delete" ON public.menu_categories;
DROP POLICY IF EXISTS "owner/manager insert" ON public.menu_items;
DROP POLICY IF EXISTS "owner/manager update" ON public.menu_items;
DROP POLICY IF EXISTS "owner/manager delete" ON public.menu_items;
DROP POLICY IF EXISTS "owner/manager insert" ON public.menu_item_options;
DROP POLICY IF EXISTS "owner/manager update" ON public.menu_item_options;
DROP POLICY IF EXISTS "owner/manager delete" ON public.menu_item_options;
REVOKE INSERT, UPDATE, DELETE ON public.menu_categories, public.menu_items, public.menu_item_options FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public._menu_text(_v jsonb, _key text, _max int, _required boolean)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE v text := NULLIF(btrim(_v->>_key), '');
BEGIN
  IF v IS NULL AND _required THEN RAISE EXCEPTION 'INVALID_NAME'; END IF;
  IF char_length(v) > _max THEN RAISE EXCEPTION 'TEXT_TOO_LONG'; END IF;
  RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.save_category(p_restaurant_id uuid, p_id uuid, p_data jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid; v_station public.station; v_rid uuid := p_restaurant_id;
BEGIN
  IF p_id IS NOT NULL THEN
    SELECT restaurant_id INTO v_rid FROM public.menu_categories WHERE id = p_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  END IF;
  IF NOT public.has_role(v_rid, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_data->>'station' NOT IN ('kitchen','bar') THEN RAISE EXCEPTION 'INVALID_STATION'; END IF;
  v_station := (p_data->>'station')::public.station;
  IF p_id IS NULL THEN
    INSERT INTO public.menu_categories (restaurant_id, name, name_fr, name_en, station, active, sort_order)
    VALUES (v_rid, public._menu_text(p_data,'name',60,true), public._menu_text(p_data,'name_fr',60,false),
      public._menu_text(p_data,'name_en',60,false), v_station, COALESCE((p_data->>'active')::boolean, true),
      (SELECT COALESCE(max(sort_order),0)+1 FROM public.menu_categories WHERE restaurant_id = v_rid))
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.menu_categories SET name = public._menu_text(p_data,'name',60,true),
      name_fr = public._menu_text(p_data,'name_fr',60,false), name_en = public._menu_text(p_data,'name_en',60,false),
      station = v_station, active = COALESCE((p_data->>'active')::boolean, active)
    WHERE id = p_id RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.reorder_categories(p_restaurant_id uuid, p_ids uuid[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(p_restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF cardinality(p_ids) <> (SELECT count(DISTINCT x) FROM unnest(p_ids) x)
     OR (SELECT array_agg(id ORDER BY id) FROM public.menu_categories WHERE restaurant_id = p_restaurant_id)
        IS DISTINCT FROM (SELECT array_agg(x ORDER BY x) FROM unnest(p_ids) x) THEN
    RAISE EXCEPTION 'INVALID_ORDER';
  END IF;
  UPDATE public.menu_categories c SET sort_order = o.n FROM unnest(p_ids) WITH ORDINALITY o(id, n) WHERE c.id = o.id;
END $$;

CREATE OR REPLACE FUNCTION public.delete_category(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rid uuid;
BEGIN
  SELECT restaurant_id INTO v_rid FROM public.menu_categories WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_rid, ARRAY['owner']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF EXISTS (SELECT 1 FROM public.menu_items WHERE category_id = p_id) THEN RAISE EXCEPTION 'CATEGORY_NOT_EMPTY'; END IF;
  DELETE FROM public.menu_categories WHERE id = p_id;
END $$;

CREATE OR REPLACE FUNCTION public.save_menu_item(p_id uuid, p_data jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_cat public.menu_categories; v_old public.menu_items; v_price numeric; v_img text; v_all public.allergen[]; v_id uuid;
BEGIN
  SELECT * INTO v_cat FROM public.menu_categories WHERE id = (p_data->>'category_id')::uuid;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_cat.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_id IS NOT NULL THEN
    SELECT * INTO v_old FROM public.menu_items WHERE id = p_id;
    IF NOT FOUND OR v_old.restaurant_id <> v_cat.restaurant_id THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  END IF;
  BEGIN v_price := (p_data->>'price')::numeric; EXCEPTION WHEN others THEN RAISE EXCEPTION 'INVALID_PRICE'; END;
  IF v_price IS NULL OR v_price < 0 OR v_price > 999.99 OR v_price <> round(v_price, 2) THEN RAISE EXCEPTION 'INVALID_PRICE'; END IF;
  v_img := NULLIF(btrim(p_data->>'image_url'), '');
  IF v_img IS NOT NULL AND v_img !~ ('/storage/v1/object/public/restaurant-media/' || v_cat.restaurant_id::text || '/menu/[^/]+$') THEN
    RAISE EXCEPTION 'INVALID_IMAGE';
  END IF;
  BEGIN
    SELECT COALESCE(array_agg(DISTINCT x::public.allergen), '{}') INTO v_all FROM jsonb_array_elements_text(COALESCE(p_data->'allergens','[]'::jsonb)) x;
  EXCEPTION WHEN others THEN RAISE EXCEPTION 'INVALID_ALLERGEN'; END;
  IF p_id IS NULL THEN
    INSERT INTO public.menu_items (restaurant_id, category_id, name, name_fr, name_en, description, description_fr, description_en,
      price, image_url, allergens, available, sort_order)
    VALUES (v_cat.restaurant_id, v_cat.id, public._menu_text(p_data,'name',80,true), public._menu_text(p_data,'name_fr',80,false),
      public._menu_text(p_data,'name_en',80,false), public._menu_text(p_data,'description',500,false),
      public._menu_text(p_data,'description_fr',500,false), public._menu_text(p_data,'description_en',500,false),
      v_price, v_img, v_all, COALESCE((p_data->>'available')::boolean, true),
      (SELECT COALESCE(max(sort_order),0)+1 FROM public.menu_items WHERE category_id = v_cat.id))
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.menu_items SET category_id = v_cat.id,
      name = public._menu_text(p_data,'name',80,true), name_fr = public._menu_text(p_data,'name_fr',80,false),
      name_en = public._menu_text(p_data,'name_en',80,false), description = public._menu_text(p_data,'description',500,false),
      description_fr = public._menu_text(p_data,'description_fr',500,false), description_en = public._menu_text(p_data,'description_en',500,false),
      price = v_price, image_url = v_img, allergens = v_all,
      available = COALESCE((p_data->>'available')::boolean, available),
      sort_order = CASE WHEN v_old.category_id = v_cat.id THEN sort_order
        ELSE (SELECT COALESCE(max(sort_order),0)+1 FROM public.menu_items WHERE category_id = v_cat.id) END
    WHERE id = p_id RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.reorder_menu_items(p_category_id uuid, p_ids uuid[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rid uuid;
BEGIN
  SELECT restaurant_id INTO v_rid FROM public.menu_categories WHERE id = p_category_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_rid, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF cardinality(p_ids) <> (SELECT count(DISTINCT x) FROM unnest(p_ids) x)
     OR (SELECT array_agg(id ORDER BY id) FROM public.menu_items WHERE category_id = p_category_id AND archived_at IS NULL)
        IS DISTINCT FROM (SELECT array_agg(x ORDER BY x) FROM unnest(p_ids) x) THEN
    RAISE EXCEPTION 'INVALID_ORDER';
  END IF;
  UPDATE public.menu_items i SET sort_order = o.n FROM unnest(p_ids) WITH ORDINALITY o(id, n) WHERE i.id = o.id;
END $$;

CREATE OR REPLACE FUNCTION public._option_ordered(_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.order_items oi
    JOIN public.menu_item_options o ON o.menu_item_id = oi.menu_item_id
    WHERE o.id = _id AND oi.options @> jsonb_build_array(jsonb_build_object('id', _id)));
$$;

CREATE OR REPLACE FUNCTION public.save_item_options(p_menu_item_id uuid, p_options jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_item public.menu_items; v_owner boolean; v_line jsonb; v_n bigint; v_id uuid; v_keep uuid[] := '{}'; v_delta numeric; r record;
BEGIN
  SELECT * INTO v_item FROM public.menu_items WHERE id = p_menu_item_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_item.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  v_owner := public.has_role(v_item.restaurant_id, ARRAY['owner']::public.member_role[]);
  IF p_options IS NULL OR jsonb_typeof(p_options) <> 'array' THEN RAISE EXCEPTION 'INVALID_OPTIONS'; END IF;
  IF (SELECT count(DISTINCT btrim(x->>'group_name')) FROM jsonb_array_elements(p_options) x) > 10
     OR EXISTS (SELECT 1 FROM jsonb_array_elements(p_options) x GROUP BY btrim(x->>'group_name') HAVING count(*) > 20) THEN
    RAISE EXCEPTION 'TOO_MANY_OPTIONS';
  END IF;
  FOR v_line, v_n IN SELECT * FROM jsonb_array_elements(p_options) WITH ORDINALITY LOOP
    BEGIN v_delta := (v_line->>'price_delta')::numeric; EXCEPTION WHEN others THEN RAISE EXCEPTION 'INVALID_DELTA'; END;
    IF v_delta IS NULL OR v_delta < -100 OR v_delta > 100 OR v_delta <> round(v_delta, 2) THEN RAISE EXCEPTION 'INVALID_DELTA'; END IF;
    v_id := NULLIF(v_line->>'id','')::uuid;
    IF v_id IS NOT NULL THEN
      UPDATE public.menu_item_options SET group_name = public._menu_text(v_line,'group_name',40,true),
        group_name_fr = public._menu_text(v_line,'group_name_fr',40,false), group_name_en = public._menu_text(v_line,'group_name_en',40,false),
        name = public._menu_text(v_line,'name',40,true), name_fr = public._menu_text(v_line,'name_fr',40,false),
        name_en = public._menu_text(v_line,'name_en',40,false), price_delta = v_delta, sort_order = v_n, archived_at = NULL
      WHERE id = v_id AND menu_item_id = p_menu_item_id;
      IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_OPTIONS'; END IF;
    ELSE
      INSERT INTO public.menu_item_options (restaurant_id, menu_item_id, group_name, group_name_fr, group_name_en, name, name_fr, name_en, price_delta, sort_order)
      VALUES (v_item.restaurant_id, p_menu_item_id, public._menu_text(v_line,'group_name',40,true), public._menu_text(v_line,'group_name_fr',40,false),
        public._menu_text(v_line,'group_name_en',40,false), public._menu_text(v_line,'name',40,true), public._menu_text(v_line,'name_fr',40,false),
        public._menu_text(v_line,'name_en',40,false), v_delta, v_n)
      RETURNING id INTO v_id;
    END IF;
    v_keep := v_keep || v_id;
  END LOOP;
  FOR r IN SELECT id FROM public.menu_item_options WHERE menu_item_id = p_menu_item_id AND archived_at IS NULL AND NOT (id = ANY(v_keep)) LOOP
    IF v_owner AND NOT public._option_ordered(r.id) THEN
      DELETE FROM public.menu_item_options WHERE id = r.id;
    ELSE
      UPDATE public.menu_item_options SET archived_at = now() WHERE id = r.id;
    END IF;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.archive_menu_item(p_id uuid, p_archived boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_item public.menu_items;
BEGIN
  SELECT * INTO v_item FROM public.menu_items WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_item.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  UPDATE public.menu_items SET archived_at = CASE WHEN p_archived THEN now() END WHERE id = p_id;
END $$;

CREATE OR REPLACE FUNCTION public.delete_menu_item(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_item public.menu_items;
BEGIN
  SELECT * INTO v_item FROM public.menu_items WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_item.restaurant_id, ARRAY['owner']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF EXISTS (SELECT 1 FROM public.order_items WHERE menu_item_id = p_id) THEN RAISE EXCEPTION 'ITEM_HAS_ORDERS'; END IF;
  DELETE FROM public.recipe_lines WHERE menu_item_id = p_id;
  DELETE FROM public.menu_item_options WHERE menu_item_id = p_id;
  DELETE FROM public.menu_items WHERE id = p_id;
END $$;

REVOKE ALL ON FUNCTION public._menu_text(jsonb,text,int,boolean), public._option_ordered(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.save_category(uuid,uuid,jsonb), public.reorder_categories(uuid,uuid[]), public.delete_category(uuid),
  public.save_menu_item(uuid,jsonb), public.reorder_menu_items(uuid,uuid[]), public.save_item_options(uuid,jsonb),
  public.archive_menu_item(uuid,boolean), public.delete_menu_item(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_category(uuid,uuid,jsonb), public.reorder_categories(uuid,uuid[]), public.delete_category(uuid),
  public.save_menu_item(uuid,jsonb), public.reorder_menu_items(uuid,uuid[]), public.save_item_options(uuid,jsonb),
  public.archive_menu_item(uuid,boolean), public.delete_menu_item(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public._place_order_core(p_table_id uuid, p_items jsonb, p_client_request_id uuid, p_placed_by uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  t public.tables; r public.restaurants; s public.table_sessions; ex public.orders;
  v_order_id uuid; v_round int; v_needs boolean; v_line jsonb; v_item public.menu_items;
  v_qty int; v_note text; v_opt_ids uuid[]; v_opts jsonb; v_delta numeric; v_n int; inv record; v_name text;
  v_staff boolean := p_placed_by IS NOT NULL;
BEGIN
  SELECT * INTO t FROM public.tables WHERE id = p_table_id AND active FOR UPDATE; -- serialise per table
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_TOKEN'; END IF;
  SELECT * INTO r FROM public.restaurants WHERE id = t.restaurant_id;
  IF NOT r.ordering_enabled THEN RAISE EXCEPTION 'ORDERING_PAUSED'; END IF;
  IF NOT v_staff AND NOT r.is_demo AND NOT public._is_open_at(r.opening_hours, r.timezone, now()) THEN
    RAISE EXCEPTION 'RESTAURANT_CLOSED';
  END IF;
  IF p_client_request_id IS NULL THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;

  SELECT * INTO ex FROM public.orders WHERE table_id = t.id AND client_request_id = p_client_request_id;
  IF FOUND THEN
    RETURN jsonb_build_object('order_id', ex.id, 'round_number', ex.round_number, 'status', ex.status,
      'needs_confirmation', ex.needs_confirmation, 'duplicate', true);
  END IF;

  IF NOT v_staff THEN
    SELECT count(*) INTO v_n FROM public.orders
    WHERE table_id = t.id AND placed_by IS NULL AND created_at > now() - interval '10 minutes';
    IF v_n >= 5 THEN RAISE EXCEPTION 'RATE_LIMITED'; END IF;
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'EMPTY_ORDER';
  END IF;
  IF jsonb_array_length(p_items) > r.max_lines_per_order THEN RAISE EXCEPTION 'TOO_MANY_LINES'; END IF;

  s := public._current_session(t.id);
  IF s.id IS NULL THEN
    INSERT INTO public.table_sessions (restaurant_id, table_id, confirmed)
    VALUES (t.restaurant_id, t.id, v_staff OR NOT r.require_first_order_confirmation) RETURNING * INTO s;
  ELSIF v_staff AND NOT s.confirmed THEN
    UPDATE public.table_sessions SET confirmed = true WHERE id = s.id RETURNING * INTO s;
  END IF;
  v_needs := NOT v_staff AND r.require_first_order_confirmation AND NOT s.confirmed;
  SELECT COALESCE(max(round_number), 0) + 1 INTO v_round FROM public.orders WHERE session_id = s.id;

  INSERT INTO public.orders (restaurant_id, session_id, table_id, round_number, client_request_id, needs_confirmation, placed_by)
  VALUES (t.restaurant_id, s.id, t.id, v_round, p_client_request_id, v_needs, p_placed_by) RETURNING id INTO v_order_id;

  FOR v_line IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT i.* INTO v_item FROM public.menu_items i JOIN public.menu_categories c ON c.id = i.category_id
    WHERE i.id = (v_line->>'menu_item_id')::uuid AND i.restaurant_id = t.restaurant_id AND c.active;
    IF NOT FOUND THEN RAISE EXCEPTION 'ITEM_NOT_FOUND'; END IF;
    IF v_item.archived_at IS NOT NULL OR NOT v_item.available OR v_item.sold_out THEN
      RAISE EXCEPTION 'ITEM_UNAVAILABLE' USING DETAIL = v_item.name;
    END IF;
    v_qty := (v_line->>'quantity')::int;
    IF v_qty IS NULL OR v_qty < 1 OR v_qty > r.max_qty_per_line THEN
      RAISE EXCEPTION 'INVALID_QUANTITY' USING DETAIL = v_item.name;
    END IF;
    v_note := NULLIF(btrim(v_line->>'note'), '');
    IF char_length(v_note) > 200 THEN RAISE EXCEPTION 'NOTE_TOO_LONG' USING DETAIL = v_item.name; END IF;

    SELECT COALESCE(array_agg(DISTINCT x::uuid), '{}') INTO v_opt_ids
    FROM jsonb_array_elements_text(COALESCE(v_line->'option_ids', '[]'::jsonb)) x;
    SELECT count(*), COALESCE(sum(o.price_delta), 0),
           COALESCE(jsonb_agg(jsonb_build_object('id', o.id, 'group_name', o.group_name, 'name', o.name,
             'name_fr', o.name_fr, 'name_en', o.name_en, 'price_delta', o.price_delta) ORDER BY o.sort_order), '[]'::jsonb)
    INTO v_n, v_delta, v_opts
    FROM public.menu_item_options o WHERE o.id = ANY(v_opt_ids) AND o.menu_item_id = v_item.id AND o.archived_at IS NULL;
    IF v_n <> COALESCE(array_length(v_opt_ids, 1), 0) THEN
      RAISE EXCEPTION 'INVALID_OPTION' USING DETAIL = v_item.name;
    END IF;
    IF v_item.price + v_delta < 0 THEN
      RAISE EXCEPTION 'INVALID_OPTION' USING DETAIL = v_item.name;
    END IF;

    INSERT INTO public.order_items (restaurant_id, order_id, menu_item_id, name_snapshot, quantity, note, options, unit_price)
    VALUES (t.restaurant_id, v_order_id, v_item.id, v_item.name, v_qty, v_note, v_opts, v_item.price + v_delta);
  END LOOP;

  PERFORM 1 FROM public.inventory_items WHERE id IN (
    SELECT rl.inventory_item_id FROM public.order_items oi
    JOIN public.recipe_lines rl ON rl.menu_item_id = oi.menu_item_id WHERE oi.order_id = v_order_id)
  ORDER BY id FOR UPDATE;

  FOR inv IN
    SELECT ii.id, ii.current_stock, SUM(oi.quantity * rl.quantity_per_portion) AS needed
    FROM public.order_items oi
    JOIN public.recipe_lines rl ON rl.menu_item_id = oi.menu_item_id
    JOIN public.inventory_items ii ON ii.id = rl.inventory_item_id
    WHERE oi.order_id = v_order_id GROUP BY ii.id, ii.current_stock ORDER BY ii.id
  LOOP
    IF inv.current_stock < inv.needed THEN
      SELECT oi.name_snapshot INTO v_name FROM public.order_items oi
      JOIN public.recipe_lines rl ON rl.menu_item_id = oi.menu_item_id
      WHERE oi.order_id = v_order_id AND rl.inventory_item_id = inv.id LIMIT 1;
      RAISE EXCEPTION 'OUT_OF_STOCK' USING DETAIL = v_name;
    END IF;
    UPDATE public.inventory_items SET current_stock = current_stock - inv.needed WHERE id = inv.id;
    INSERT INTO public.stock_movements (restaurant_id, inventory_item_id, delta, reason, order_id, created_by)
    VALUES (t.restaurant_id, inv.id, -inv.needed, 'order', v_order_id, p_placed_by);
  END LOOP;

  UPDATE public.table_sessions SET last_activity_at = now() WHERE id = s.id;

  RETURN jsonb_build_object('order_id', v_order_id, 'round_number', v_round, 'status', 'new',
    'needs_confirmation', v_needs, 'duplicate', false);
END $function$;

CREATE OR REPLACE FUNCTION public.get_menu(p_token text)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE t public.tables;
BEGIN
  t := public._resolve_table(p_token);
  RETURN jsonb_build_object('categories', COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', c.id, 'name', c.name, 'name_fr', c.name_fr, 'name_en', c.name_en, 'station', c.station,
      'items', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'id', i.id, 'name', i.name, 'name_fr', i.name_fr, 'name_en', i.name_en,
          'description', i.description, 'description_fr', i.description_fr, 'description_en', i.description_en,
          'price', i.price, 'image_url', i.image_url, 'allergens', to_jsonb(i.allergens),
          'orderable', i.available AND NOT i.sold_out,
          'options', COALESCE((
            SELECT jsonb_agg(jsonb_build_object(
              'id', o.id, 'group_name', o.group_name, 'group_name_fr', o.group_name_fr, 'group_name_en', o.group_name_en,
              'name', o.name, 'name_fr', o.name_fr, 'name_en', o.name_en, 'price_delta', o.price_delta)
              ORDER BY o.sort_order, o.name)
            FROM public.menu_item_options o WHERE o.menu_item_id = i.id AND o.archived_at IS NULL), '[]'::jsonb))
          ORDER BY i.sort_order, i.name)
        FROM public.menu_items i WHERE i.category_id = c.id AND i.archived_at IS NULL), '[]'::jsonb))
      ORDER BY c.sort_order, c.name)
    FROM public.menu_categories c WHERE c.restaurant_id = t.restaurant_id AND c.active), '[]'::jsonb));
END $function$;