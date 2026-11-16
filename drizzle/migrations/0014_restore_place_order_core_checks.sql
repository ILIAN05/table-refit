CREATE OR REPLACE FUNCTION public._place_order_core(p_table_id uuid, p_items jsonb, p_client_request_id uuid, p_placed_by uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  t public.tables; r public.restaurants; s public.table_sessions; ex public.orders;
  v_order_id uuid; v_round int; v_needs boolean; v_line jsonb; v_item public.menu_items;
  v_group_count int; v_qty int; v_note text; v_opt_ids uuid[]; v_opts jsonb; v_delta numeric; v_n int; inv record; v_name text;
  v_staff boolean := p_placed_by IS NOT NULL;
BEGIN
  SELECT * INTO t FROM public.tables WHERE id = p_table_id AND active FOR UPDATE; -- serialise per table
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_TOKEN'; END IF;
  SELECT * INTO r FROM public.restaurants WHERE id = t.restaurant_id;
  IF r.account_status = 'suspended' THEN RAISE EXCEPTION 'RESTAURANT_SUSPENDED'; END IF;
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
    IF v_n >= 12 THEN RAISE EXCEPTION 'RATE_LIMITED'; END IF;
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
    SELECT count(*), count(DISTINCT o.group_name), COALESCE(sum(o.price_delta), 0),
           COALESCE(jsonb_agg(jsonb_build_object('id', o.id, 'group_name', o.group_name, 'name', o.name,
             'name_fr', o.name_fr, 'name_en', o.name_en, 'price_delta', o.price_delta) ORDER BY o.sort_order), '[]'::jsonb)
    INTO v_n, v_group_count, v_delta, v_opts
    FROM public.menu_item_options o WHERE o.id = ANY(v_opt_ids) AND o.menu_item_id = v_item.id AND o.archived_at IS NULL;
    IF v_n <> COALESCE(array_length(v_opt_ids, 1), 0) OR v_group_count <> v_n THEN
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

REVOKE ALL ON FUNCTION public._place_order_core(uuid, jsonb, uuid, uuid) FROM PUBLIC, anon, authenticated;