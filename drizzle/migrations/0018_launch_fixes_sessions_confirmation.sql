CREATE OR REPLACE FUNCTION public._current_session(_table_id uuid)
 RETURNS table_sessions
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v public.table_sessions;
BEGIN
  SELECT * INTO v FROM public.table_sessions WHERE table_id = _table_id AND closed_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF v.last_activity_at < now() - interval '5 hours' THEN
    UPDATE public.table_sessions SET closed_at = now() WHERE id = v.id;
    UPDATE public.service_requests SET status = 'handled', handled_at = now(), handled_by = auth.uid()
    WHERE table_id = _table_id AND restaurant_id = v.restaurant_id AND status = 'open';
    RETURN NULL;
  END IF;
  RETURN v;
END $function$;

CREATE OR REPLACE FUNCTION public.create_service_request(p_token text, p_type service_request_type, p_payment_preference payment_preference DEFAULT NULL::payment_preference)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE t public.tables; r public.restaurants; s public.table_sessions; v_id uuid;
BEGIN
  t := public._resolve_table(p_token);
  PERFORM 1 FROM public.tables WHERE id = t.id FOR UPDATE;
  SELECT * INTO r FROM public.restaurants WHERE id = t.restaurant_id;
  IF NOT r.is_demo AND NOT public._is_open_at(r.opening_hours, r.timezone, now())
     AND (public._current_session(t.id)).id IS NULL THEN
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
END $function$;

CREATE OR REPLACE FUNCTION public.set_order_status(p_order_id uuid, p_status order_status, p_cancel_reason text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    UPDATE public.table_sessions SET last_activity_at = now() WHERE id = o.session_id AND closed_at IS NULL;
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
  UPDATE public.table_sessions SET last_activity_at = now() WHERE id = o.session_id AND closed_at IS NULL;
END $function$;

CREATE OR REPLACE FUNCTION public.confirm_session(p_session_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.table_sessions WHERE id = p_session_id AND closed_at IS NULL;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  UPDATE public.table_sessions SET confirmed = true, last_activity_at = now() WHERE id = p_session_id;
  UPDATE public.orders SET needs_confirmation = false WHERE session_id = p_session_id AND status <> 'cancelled';
END $function$;

CREATE OR REPLACE FUNCTION public.claim_pos_orders(p_restaurant_id uuid, p_limit integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_connection public.pos_connections; v_orders jsonb;
BEGIN
  SELECT * INTO v_connection FROM public.pos_connections
  WHERE restaurant_id = p_restaurant_id AND status = 'active';
  IF NOT FOUND THEN
    RETURN jsonb_build_object('connection', NULL, 'orders', '[]'::jsonb);
  END IF;
  IF p_limit IS NULL OR p_limit < 1 THEN RAISE EXCEPTION 'INVALID_LIMIT'; END IF;
  WITH candidates AS (
    SELECT id FROM public.orders
    WHERE restaurant_id = p_restaurant_id AND pos_push_status = 'pending'
      AND pos_next_attempt_at <= now() AND status <> 'cancelled'
      AND NOT needs_confirmation
    ORDER BY created_at, id LIMIT p_limit FOR UPDATE SKIP LOCKED
  ), claimed AS (
    UPDATE public.orders o
    SET pos_next_attempt_at = now() + interval '2 minutes', pos_push_attempts = o.pos_push_attempts + 1
    FROM candidates c WHERE o.id = c.id RETURNING o.*
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', o.id, 'table_number', t.number, 'round_number', o.round_number,
    'created_at', o.created_at, 'attempt', o.pos_push_attempts,
    'items', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'menu_item_id', oi.menu_item_id, 'name', oi.name_snapshot, 'quantity', oi.quantity,
      'unit_price', oi.unit_price, 'note', oi.note, 'options', oi.options
    ) ORDER BY oi.created_at, oi.id) FROM public.order_items oi WHERE oi.order_id = o.id), '[]'::jsonb)
  ) ORDER BY o.created_at, o.id), '[]'::jsonb) INTO v_orders
  FROM claimed o JOIN public.tables t ON t.id = o.table_id;
  RETURN jsonb_build_object('connection', jsonb_build_object(
    'id', v_connection.id, 'provider', v_connection.provider,
    'config', v_connection.config, 'status', v_connection.status), 'orders', v_orders);
END $function$;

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
    UPDATE public.orders SET needs_confirmation = false
    WHERE session_id = s.id AND needs_confirmation AND status <> 'cancelled';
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

CREATE OR REPLACE FUNCTION public.archive_inventory_item(p_id uuid, p_archived boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_item public.inventory_items;
BEGIN
  SELECT * INTO v_item FROM public.inventory_items WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_item.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_archived IS NULL THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  IF p_archived AND EXISTS (SELECT 1 FROM public.recipe_lines rl JOIN public.menu_items mi ON mi.id = rl.menu_item_id
    WHERE rl.inventory_item_id = p_id AND mi.archived_at IS NULL) THEN RAISE EXCEPTION 'IN_USE'; END IF;
  UPDATE public.inventory_items SET archived_at = CASE WHEN p_archived THEN now() ELSE NULL END WHERE id = p_id;
END $function$;