-- ===== Internal helpers =====
CREATE OR REPLACE FUNCTION public._is_open_at(_hours jsonb, _tz text, _at timestamptz)
RETURNS boolean LANGUAGE plpgsql STABLE SET search_path = public AS $$
DECLARE
  v_local timestamp := _at AT TIME ZONE _tz;
  v_time time := v_local::time;
  v_today text := lower(to_char(v_local, 'dy'));
  v_yesterday text := lower(to_char(v_local - interval '1 day', 'dy'));
  v_slot jsonb; s time; e time;
BEGIN
  FOR v_slot IN SELECT * FROM jsonb_array_elements(COALESCE(_hours->v_today, '[]'::jsonb)) LOOP
    s := (v_slot->>0)::time; e := (v_slot->>1)::time;
    IF e > s THEN
      IF v_time >= s AND v_time < e THEN RETURN true; END IF;
    ELSE -- crosses midnight: open from s until end of today
      IF v_time >= s THEN RETURN true; END IF;
    END IF;
  END LOOP;
  -- late slot from yesterday that runs past midnight
  FOR v_slot IN SELECT * FROM jsonb_array_elements(COALESCE(_hours->v_yesterday, '[]'::jsonb)) LOOP
    s := (v_slot->>0)::time; e := (v_slot->>1)::time;
    IF e <= s AND v_time < e THEN RETURN true; END IF;
  END LOOP;
  RETURN false;
END $$;

CREATE OR REPLACE FUNCTION public._resolve_table(_token text)
RETURNS public.tables LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.tables;
BEGIN
  SELECT * INTO v FROM public.tables WHERE qr_token = _token AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_TOKEN'; END IF;
  RETURN v;
END $$;

-- returns the open session for a table, auto-closing it after 3h of inactivity
CREATE OR REPLACE FUNCTION public._current_session(_table_id uuid)
RETURNS public.table_sessions LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.table_sessions;
BEGIN
  SELECT * INTO v FROM public.table_sessions WHERE table_id = _table_id AND closed_at IS NULL;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF v.last_activity_at < now() - interval '3 hours' THEN
    UPDATE public.table_sessions SET closed_at = now() WHERE id = v.id;
    RETURN NULL;
  END IF;
  RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public._restore_order_stock(_order_id uuid, _user uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT rl.inventory_item_id, o.restaurant_id, SUM(oi.quantity * rl.quantity_per_portion) AS qty
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    JOIN public.recipe_lines rl ON rl.menu_item_id = oi.menu_item_id
    WHERE oi.order_id = _order_id
    GROUP BY rl.inventory_item_id, o.restaurant_id ORDER BY rl.inventory_item_id
  LOOP
    UPDATE public.inventory_items SET current_stock = current_stock + r.qty WHERE id = r.inventory_item_id;
    INSERT INTO public.stock_movements (restaurant_id, inventory_item_id, delta, reason, order_id, created_by)
    VALUES (r.restaurant_id, r.inventory_item_id, r.qty, 'cancellation', _order_id, _user);
  END LOOP;
END $$;

-- ===== Guest RPCs =====
CREATE OR REPLACE FUNCTION public.get_table_context(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.tables; r public.restaurants; v_open boolean; v_reason text;
BEGIN
  t := public._resolve_table(p_token);
  SELECT * INTO r FROM public.restaurants WHERE id = t.restaurant_id;
  v_open := r.is_demo OR public._is_open_at(r.opening_hours, r.timezone, now());
  v_reason := CASE WHEN NOT r.ordering_enabled THEN 'paused' WHEN NOT v_open THEN 'closed' ELSE 'ok' END;
  RETURN jsonb_build_object(
    'restaurant', jsonb_build_object('name', r.name, 'logo_url', r.logo_url, 'is_demo', r.is_demo,
      'max_qty_per_line', r.max_qty_per_line, 'max_lines_per_order', r.max_lines_per_order),
    'table', jsonb_build_object('number', t.number, 'area', t.area),
    'ordering_enabled', r.ordering_enabled,
    'is_open_now', v_open,
    'accepting_orders', v_reason = 'ok',
    'reason', v_reason);
END $$;

CREATE OR REPLACE FUNCTION public.get_menu(p_token text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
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
            FROM public.menu_item_options o WHERE o.menu_item_id = i.id), '[]'::jsonb))
          ORDER BY i.sort_order, i.name)
        FROM public.menu_items i WHERE i.category_id = c.id), '[]'::jsonb))
      ORDER BY c.sort_order, c.name)
    FROM public.menu_categories c WHERE c.restaurant_id = t.restaurant_id AND c.active), '[]'::jsonb));
END $$;

CREATE OR REPLACE FUNCTION public.place_order(p_token text, p_items jsonb, p_client_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  t public.tables; r public.restaurants; s public.table_sessions; ex public.orders;
  v_order_id uuid; v_round int; v_needs boolean; v_line jsonb; v_item public.menu_items;
  v_qty int; v_note text; v_opt_ids uuid[]; v_opts jsonb; v_delta numeric; v_n int; inv record; v_name text;
BEGIN
  t := public._resolve_table(p_token);
  PERFORM 1 FROM public.tables WHERE id = t.id FOR UPDATE; -- serialise per table
  SELECT * INTO r FROM public.restaurants WHERE id = t.restaurant_id;
  IF NOT r.ordering_enabled THEN RAISE EXCEPTION 'ORDERING_PAUSED'; END IF;
  IF NOT r.is_demo AND NOT public._is_open_at(r.opening_hours, r.timezone, now()) THEN
    RAISE EXCEPTION 'RESTAURANT_CLOSED';
  END IF;
  IF p_client_request_id IS NULL THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;

  SELECT * INTO ex FROM public.orders WHERE table_id = t.id AND client_request_id = p_client_request_id;
  IF FOUND THEN
    RETURN jsonb_build_object('order_id', ex.id, 'round_number', ex.round_number, 'status', ex.status,
      'needs_confirmation', ex.needs_confirmation, 'duplicate', true);
  END IF;

  SELECT count(*) INTO v_n FROM public.orders
  WHERE table_id = t.id AND placed_by IS NULL AND created_at > now() - interval '10 minutes';
  IF v_n >= 5 THEN RAISE EXCEPTION 'RATE_LIMITED'; END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'EMPTY_ORDER';
  END IF;
  IF jsonb_array_length(p_items) > r.max_lines_per_order THEN RAISE EXCEPTION 'TOO_MANY_LINES'; END IF;

  s := public._current_session(t.id);
  IF s.id IS NULL THEN
    INSERT INTO public.table_sessions (restaurant_id, table_id, confirmed)
    VALUES (t.restaurant_id, t.id, NOT r.require_first_order_confirmation) RETURNING * INTO s;
  END IF;
  v_needs := r.require_first_order_confirmation AND NOT s.confirmed;
  SELECT COALESCE(max(round_number), 0) + 1 INTO v_round FROM public.orders WHERE session_id = s.id;

  INSERT INTO public.orders (restaurant_id, session_id, table_id, round_number, client_request_id, needs_confirmation)
  VALUES (t.restaurant_id, s.id, t.id, v_round, p_client_request_id, v_needs) RETURNING id INTO v_order_id;

  FOR v_line IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT i.* INTO v_item FROM public.menu_items i JOIN public.menu_categories c ON c.id = i.category_id
    WHERE i.id = (v_line->>'menu_item_id')::uuid AND i.restaurant_id = t.restaurant_id AND c.active;
    IF NOT FOUND THEN RAISE EXCEPTION 'ITEM_NOT_FOUND'; END IF;
    IF NOT v_item.available OR v_item.sold_out THEN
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
    FROM public.menu_item_options o WHERE o.id = ANY(v_opt_ids) AND o.menu_item_id = v_item.id;
    IF v_n <> COALESCE(array_length(v_opt_ids, 1), 0) THEN
      RAISE EXCEPTION 'INVALID_OPTION' USING DETAIL = v_item.name;
    END IF;

    INSERT INTO public.order_items (restaurant_id, order_id, menu_item_id, name_snapshot, quantity, note, options, unit_price)
    VALUES (t.restaurant_id, v_order_id, v_item.id, v_item.name, v_qty, v_note, v_opts, v_item.price + v_delta);
  END LOOP;

  -- stock: lock rows, check, decrement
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
    INSERT INTO public.stock_movements (restaurant_id, inventory_item_id, delta, reason, order_id)
    VALUES (t.restaurant_id, inv.id, -inv.needed, 'order', v_order_id);
  END LOOP;

  UPDATE public.table_sessions SET last_activity_at = now() WHERE id = s.id;

  RETURN jsonb_build_object('order_id', v_order_id, 'round_number', v_round, 'status', 'new',
    'needs_confirmation', v_needs, 'duplicate', false);
END $$;

CREATE OR REPLACE FUNCTION public.get_my_visit(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.tables; s public.table_sessions;
BEGIN
  t := public._resolve_table(p_token);
  s := public._current_session(t.id);
  IF s.id IS NULL THEN
    RETURN jsonb_build_object('session', NULL, 'rounds', '[]'::jsonb, 'total', 0);
  END IF;
  RETURN jsonb_build_object(
    'session', jsonb_build_object('opened_at', s.opened_at, 'confirmed', s.confirmed),
    'rounds', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'order_id', o.id, 'round_number', o.round_number, 'status', o.status,
        'needs_confirmation', o.needs_confirmation, 'cancel_reason', o.cancel_reason, 'created_at', o.created_at,
        'items', (SELECT jsonb_agg(jsonb_build_object('name', oi.name_snapshot, 'menu_item_id', oi.menu_item_id,
                    'quantity', oi.quantity, 'note', oi.note, 'options', oi.options, 'unit_price', oi.unit_price)
                    ORDER BY oi.created_at)
                  FROM public.order_items oi WHERE oi.order_id = o.id))
        ORDER BY o.round_number)
      FROM public.orders o WHERE o.session_id = s.id), '[]'::jsonb),
    'total', COALESCE((
      SELECT sum(oi.quantity * oi.unit_price) FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE o.session_id = s.id AND o.status <> 'cancelled'), 0));
END $$;

CREATE OR REPLACE FUNCTION public.create_service_request(p_token text, p_type public.service_request_type,
  p_payment_preference public.payment_preference DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.tables; s public.table_sessions; v_id uuid;
BEGIN
  t := public._resolve_table(p_token);
  PERFORM 1 FROM public.tables WHERE id = t.id FOR UPDATE;
  IF p_type IS NULL THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  IF p_payment_preference IS NOT NULL AND p_type <> 'request_bill' THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  IF EXISTS (SELECT 1 FROM public.service_requests WHERE table_id = t.id AND type = p_type
             AND created_at > now() - interval '2 minutes') THEN
    RAISE EXCEPTION 'COOLDOWN';
  END IF;
  s := public._current_session(t.id);
  INSERT INTO public.service_requests (restaurant_id, table_id, session_id, type, payment_preference)
  VALUES (t.restaurant_id, t.id, s.id, p_type, p_payment_preference) RETURNING id INTO v_id;
  IF s.id IS NOT NULL THEN
    UPDATE public.table_sessions SET last_activity_at = now() WHERE id = s.id;
  END IF;
  RETURN jsonb_build_object('request_id', v_id, 'type', p_type, 'status', 'open');
END $$;

-- ===== Staff RPCs =====
CREATE OR REPLACE FUNCTION public.create_restaurant(p_name text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'NOT_AUTHENTICATED'; END IF;
  IF p_name IS NULL OR char_length(btrim(p_name)) = 0 THEN RAISE EXCEPTION 'INVALID_NAME'; END IF;
  INSERT INTO public.restaurants (name, is_demo) VALUES (btrim(p_name), false) RETURNING id INTO v_id;
  INSERT INTO public.restaurant_members (restaurant_id, user_id, role) VALUES (v_id, auth.uid(), 'owner');
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.set_order_status(p_order_id uuid, p_status public.order_status,
  p_cancel_reason text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders; v_role public.member_role; ok boolean := false;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  SELECT role INTO v_role FROM public.restaurant_members WHERE restaurant_id = o.restaurant_id AND user_id = auth.uid();
  IF v_role IS NULL THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;

  IF p_status = 'cancelled' THEN
    IF o.status IN ('served','cancelled') THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
    IF p_cancel_reason IS NULL OR char_length(btrim(p_cancel_reason)) = 0 THEN RAISE EXCEPTION 'REASON_REQUIRED'; END IF;
    UPDATE public.orders SET status = 'cancelled', cancel_reason = btrim(p_cancel_reason), cancelled_at = now(),
      needs_confirmation = false WHERE id = o.id;
    PERFORM public._restore_order_stock(o.id, auth.uid());
    RETURN;
  END IF;

  IF o.needs_confirmation THEN RAISE EXCEPTION 'NEEDS_CONFIRMATION'; END IF;

  ok := (o.status, p_status) IN (('new','in_preparation'),('in_preparation','ready'),
                                 ('in_preparation','new'),('ready','in_preparation'));
  IF NOT ok AND v_role <> 'kitchen' THEN
    ok := (o.status, p_status) IN (('ready','served'),('served','ready'));
  END IF;
  IF NOT ok THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;

  UPDATE public.orders SET status = p_status,
    in_preparation_at = CASE WHEN p_status = 'in_preparation' AND o.status = 'new' THEN now()
                             WHEN p_status = 'new' THEN NULL ELSE in_preparation_at END,
    ready_at = CASE WHEN p_status = 'ready' AND o.status = 'in_preparation' THEN now()
                    WHEN p_status IN ('new','in_preparation') THEN NULL ELSE ready_at END,
    served_at = CASE WHEN p_status = 'served' THEN now() ELSE NULL END
  WHERE id = o.id;
END $$;

CREATE OR REPLACE FUNCTION public.set_item_availability(p_menu_item_id uuid, p_available boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.menu_items WHERE id = p_menu_item_id;
  IF v_rest IS NULL OR NOT public.is_member(v_rest) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  UPDATE public.menu_items SET available = p_available WHERE id = p_menu_item_id;
END $$;

CREATE OR REPLACE FUNCTION public.set_ordering_enabled(p_restaurant_id uuid, p_enabled boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_member(p_restaurant_id) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  UPDATE public.restaurants SET ordering_enabled = p_enabled WHERE id = p_restaurant_id;
END $$;

CREATE OR REPLACE FUNCTION public.confirm_session(p_session_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.table_sessions WHERE id = p_session_id AND closed_at IS NULL;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  UPDATE public.table_sessions SET confirmed = true WHERE id = p_session_id;
  UPDATE public.orders SET needs_confirmation = false WHERE session_id = p_session_id AND status <> 'cancelled';
END $$;

CREATE OR REPLACE FUNCTION public.close_table_session(p_session_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.table_sessions WHERE id = p_session_id AND closed_at IS NULL;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  UPDATE public.table_sessions SET closed_at = now(), closed_by = auth.uid() WHERE id = p_session_id;
END $$;

CREATE OR REPLACE FUNCTION public.handle_service_request(p_request_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.service_requests WHERE id = p_request_id;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  UPDATE public.service_requests SET status = 'handled', handled_at = now(), handled_by = auth.uid()
  WHERE id = p_request_id AND status = 'open';
END $$;

CREATE OR REPLACE FUNCTION public.regenerate_table_token(p_table_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid; v_token text;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.tables WHERE id = p_table_id;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  v_token := replace(gen_random_uuid()::text, '-', '');
  UPDATE public.tables SET qr_token = v_token WHERE id = p_table_id;
  RETURN v_token;
END $$;

CREATE OR REPLACE FUNCTION public.record_stock_movement(p_inventory_item_id uuid, p_delta numeric,
  p_reason public.stock_reason, p_note text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.inventory_items WHERE id = p_inventory_item_id FOR UPDATE;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF p_reason NOT IN ('delivery','manual_correction') OR p_delta IS NULL OR p_delta = 0 THEN
    RAISE EXCEPTION 'INVALID_REQUEST';
  END IF;
  UPDATE public.inventory_items SET current_stock = current_stock + p_delta WHERE id = p_inventory_item_id;
  INSERT INTO public.stock_movements (restaurant_id, inventory_item_id, delta, reason, created_by, note)
  VALUES (v_rest, p_inventory_item_id, p_delta, p_reason, auth.uid(), p_note);
END $$;

CREATE OR REPLACE FUNCTION public.reset_demo(p_restaurant_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record;
BEGIN
  IF NOT public.has_role(p_restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.restaurants WHERE id = p_restaurant_id AND is_demo) THEN
    RAISE EXCEPTION 'NOT_DEMO';
  END IF;
  UPDATE public.orders SET status = 'cancelled', cancel_reason = 'Demo reset', cancelled_at = now(), needs_confirmation = false
  WHERE restaurant_id = p_restaurant_id AND status NOT IN ('served','cancelled');
  UPDATE public.table_sessions SET closed_at = now(), closed_by = auth.uid()
  WHERE restaurant_id = p_restaurant_id AND closed_at IS NULL;
  UPDATE public.service_requests SET status = 'handled', handled_at = now(), handled_by = auth.uid()
  WHERE restaurant_id = p_restaurant_id AND status = 'open';
  FOR r IN SELECT id, current_stock, reset_stock FROM public.inventory_items
           WHERE restaurant_id = p_restaurant_id AND reset_stock IS NOT NULL AND current_stock <> reset_stock FOR UPDATE LOOP
    INSERT INTO public.stock_movements (restaurant_id, inventory_item_id, delta, reason, created_by, note)
    VALUES (p_restaurant_id, r.id, r.reset_stock - r.current_stock, 'manual_correction', auth.uid(), 'Demo reset');
    UPDATE public.inventory_items SET current_stock = r.reset_stock WHERE id = r.id;
  END LOOP;
  UPDATE public.menu_items SET available = true WHERE restaurant_id = p_restaurant_id;
  UPDATE public.restaurants SET ordering_enabled = true WHERE id = p_restaurant_id;
END $$;

-- ===== Execute grants =====
REVOKE ALL ON FUNCTION public._is_open_at(jsonb, text, timestamptz) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._resolve_table(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._current_session(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._restore_order_stock(uuid, uuid) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.get_table_context(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_menu(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.place_order(text, jsonb, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_my_visit(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_service_request(text, public.service_request_type, public.payment_preference) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_table_context(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_menu(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_order(text, jsonb, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_visit(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_service_request(text, public.service_request_type, public.payment_preference) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.create_restaurant(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_order_status(uuid, public.order_status, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_item_availability(uuid, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_ordering_enabled(uuid, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.confirm_session(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.close_table_session(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.handle_service_request(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.regenerate_table_token(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_stock_movement(uuid, numeric, public.stock_reason, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reset_demo(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_restaurant(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_order_status(uuid, public.order_status, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_item_availability(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_ordering_enabled(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_session(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.close_table_session(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_service_request(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.regenerate_table_token(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_stock_movement(uuid, numeric, public.stock_reason, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reset_demo(uuid) TO authenticated;
