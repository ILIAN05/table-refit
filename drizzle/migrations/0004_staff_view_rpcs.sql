-- ===== Shared order core (not callable from the app) =====
CREATE OR REPLACE FUNCTION public._place_order_core(p_table_id uuid, p_items jsonb, p_client_request_id uuid, p_placed_by uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
END $$;
REVOKE ALL ON FUNCTION public._place_order_core(uuid, jsonb, uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.place_order(p_token text, p_items jsonb, p_client_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.tables;
BEGIN
  t := public._resolve_table(p_token);
  RETURN public._place_order_core(t.id, p_items, p_client_request_id, NULL);
END $$;

CREATE OR REPLACE FUNCTION public.staff_place_order(p_table_id uuid, p_items jsonb, p_client_request_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.tables WHERE id = p_table_id;
  IF v_rest IS NULL OR auth.uid() IS NULL
     OR NOT public.has_role(v_rest, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  RETURN public._place_order_core(p_table_id, p_items, p_client_request_id, auth.uid());
END $$;
REVOKE ALL ON FUNCTION public.staff_place_order(uuid, jsonb, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.staff_place_order(uuid, jsonb, uuid) TO authenticated;

-- ===== POS booking =====
CREATE OR REPLACE FUNCTION public.mark_pos_booked(p_order_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND OR NOT public.has_role(o.restaurant_id, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF o.status = 'cancelled' THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
  IF o.pos_booked_at IS NOT NULL THEN RETURN; END IF;
  UPDATE public.orders SET pos_booked_at = now() WHERE id = o.id;
END $$;
REVOKE ALL ON FUNCTION public.mark_pos_booked(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_pos_booked(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.unmark_pos_booked(p_order_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND OR NOT public.has_role(o.restaurant_id, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF o.pos_booked_at IS NULL THEN RAISE EXCEPTION 'NOT_BOOKED'; END IF;
  IF NOT public.has_role(o.restaurant_id, ARRAY['owner','manager']::public.member_role[])
     AND o.pos_booked_at < now() - interval '5 minutes' THEN
    RAISE EXCEPTION 'UNDO_EXPIRED';
  END IF;
  UPDATE public.orders SET pos_booked_at = NULL WHERE id = o.id;
END $$;
REVOKE ALL ON FUNCTION public.unmark_pos_booked(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.unmark_pos_booked(uuid) TO authenticated;

-- ===== Close table =====
DROP FUNCTION IF EXISTS public.close_table_session(uuid);
CREATE FUNCTION public.close_table_session(p_session_id uuid, p_confirm_unbooked boolean DEFAULT false)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.table_sessions;
BEGIN
  SELECT * INTO s FROM public.table_sessions WHERE id = p_session_id AND closed_at IS NULL FOR UPDATE;
  IF NOT FOUND OR NOT public.has_role(s.restaurant_id, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF NOT COALESCE(p_confirm_unbooked, false) AND EXISTS (
    SELECT 1 FROM public.orders WHERE session_id = s.id AND status <> 'cancelled' AND pos_booked_at IS NULL) THEN
    RAISE EXCEPTION 'UNBOOKED_ORDERS';
  END IF;
  UPDATE public.table_sessions SET closed_at = now(), closed_by = auth.uid() WHERE id = s.id;
  UPDATE public.service_requests SET status = 'handled', handled_at = now(), handled_by = auth.uid()
  WHERE table_id = s.table_id AND status = 'open';
END $$;
REVOKE ALL ON FUNCTION public.close_table_session(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.close_table_session(uuid, boolean) TO authenticated;

-- ===== Service requests only when open =====
CREATE OR REPLACE FUNCTION public.create_service_request(p_token text, p_type public.service_request_type,
  p_payment_preference public.payment_preference DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.tables; r public.restaurants; s public.table_sessions; v_id uuid;
BEGIN
  t := public._resolve_table(p_token);
  PERFORM 1 FROM public.tables WHERE id = t.id FOR UPDATE;
  SELECT * INTO r FROM public.restaurants WHERE id = t.restaurant_id;
  IF NOT r.is_demo AND NOT public._is_open_at(r.opening_hours, r.timezone, now()) THEN
    RAISE EXCEPTION 'RESTAURANT_CLOSED';
  END IF;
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

-- ===== Staff read RPCs =====
CREATE OR REPLACE FUNCTION public.get_staff_floor(p_restaurant_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v jsonb := '[]'::jsonb; t public.tables; s public.table_sessions;
BEGIN
  IF NOT public.has_role(p_restaurant_id, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  FOR t IN SELECT * FROM public.tables WHERE restaurant_id = p_restaurant_id AND active ORDER BY number LOOP
    s := public._current_session(t.id);
    v := v || jsonb_build_object(
      'table_id', t.id, 'number', t.number, 'area', t.area,
      'session', CASE WHEN s.id IS NULL THEN NULL ELSE jsonb_build_object('id', s.id, 'opened_at', s.opened_at, 'confirmed', s.confirmed) END,
      'requests', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', q.id, 'type', q.type,
          'payment_preference', q.payment_preference, 'created_at', q.created_at) ORDER BY q.created_at)
        FROM public.service_requests q WHERE q.table_id = t.id AND q.status = 'open'), '[]'::jsonb),
      'orders', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', o.id, 'status', o.status,
          'needs_confirmation', o.needs_confirmation, 'created_at', o.created_at, 'ready_at', o.ready_at,
          'pos_booked_at', o.pos_booked_at) ORDER BY o.created_at)
        FROM public.orders o WHERE o.session_id = s.id), '[]'::jsonb));
  END LOOP;
  RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.get_staff_floor(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_staff_floor(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_staff_table_detail(p_table_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.tables; s public.table_sessions;
BEGIN
  SELECT * INTO t FROM public.tables WHERE id = p_table_id;
  IF NOT FOUND OR NOT public.has_role(t.restaurant_id, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  s := public._current_session(t.id);
  RETURN jsonb_build_object(
    'table_id', t.id, 'number', t.number, 'area', t.area, 'qr_token', t.qr_token,
    'session', CASE WHEN s.id IS NULL THEN NULL ELSE jsonb_build_object('id', s.id, 'opened_at', s.opened_at, 'confirmed', s.confirmed) END,
    'requests', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', q.id, 'type', q.type,
        'payment_preference', q.payment_preference, 'created_at', q.created_at) ORDER BY q.created_at)
      FROM public.service_requests q WHERE q.table_id = t.id AND q.status = 'open'), '[]'::jsonb),
    'rounds', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'order_id', o.id, 'round_number', o.round_number, 'status', o.status,
        'needs_confirmation', o.needs_confirmation, 'cancel_reason', o.cancel_reason, 'created_at', o.created_at,
        'ready_at', o.ready_at, 'pos_booked_at', o.pos_booked_at, 'by_staff', o.placed_by IS NOT NULL,
        'items', (SELECT jsonb_agg(jsonb_build_object('name', oi.name_snapshot, 'quantity', oi.quantity,
                    'note', oi.note, 'options', oi.options, 'unit_price', oi.unit_price) ORDER BY oi.created_at)
                  FROM public.order_items oi WHERE oi.order_id = o.id)) ORDER BY o.round_number)
      FROM public.orders o WHERE o.session_id = s.id), '[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.get_staff_table_detail(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_staff_table_detail(uuid) TO authenticated;

ALTER PUBLICATION supabase_realtime ADD TABLE public.service_requests, public.table_sessions;