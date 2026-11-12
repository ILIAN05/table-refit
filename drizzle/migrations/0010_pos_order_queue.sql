ALTER TABLE public.orders
  ADD COLUMN pos_push_status text NULL CHECK (pos_push_status IN ('pending','sent','failed')),
  ADD COLUMN pos_push_attempts integer NOT NULL DEFAULT 0,
  ADD COLUMN pos_next_attempt_at timestamptz,
  ADD COLUMN pos_last_error text CHECK (pos_last_error IS NULL OR char_length(pos_last_error) <= 500);

CREATE INDEX orders_pos_push_queue_idx ON public.orders (restaurant_id, pos_push_status, pos_next_attempt_at);

CREATE FUNCTION public._initialize_order_pos_push()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF EXISTS (SELECT 1 FROM public.pos_connections WHERE restaurant_id = NEW.restaurant_id AND status = 'active' AND provider <> 'manual') THEN
    NEW.pos_push_status := 'pending';
    NEW.pos_next_attempt_at := now();
  ELSE
    NEW.pos_push_status := NULL;
    NEW.pos_next_attempt_at := NULL;
  END IF;
  RETURN NEW;
END $function$;
REVOKE ALL ON FUNCTION public._initialize_order_pos_push() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER initialize_order_pos_push BEFORE INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public._initialize_order_pos_push();

DROP POLICY "owner insert pos" ON public.pos_connections;
DROP POLICY "owner update pos" ON public.pos_connections;
DROP POLICY "owner delete pos" ON public.pos_connections;
REVOKE INSERT, UPDATE, DELETE ON public.pos_connections FROM authenticated, anon;

CREATE FUNCTION public.set_pos_connection(p_restaurant_id uuid, p_provider text, p_config jsonb, p_active boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(p_restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF p_provider IS NULL OR p_provider !~ '^[a-z0-9_-]{1,30}$' THEN
    RAISE EXCEPTION 'INVALID_PROVIDER';
  END IF;
  IF p_config IS NULL OR jsonb_typeof(p_config) <> 'object' OR octet_length(p_config::text) >= 2048 THEN
    RAISE EXCEPTION 'INVALID_CONFIG';
  END IF;
  INSERT INTO public.pos_connections (restaurant_id, provider, config, status)
  VALUES (p_restaurant_id, p_provider, p_config, CASE WHEN p_active THEN 'active' ELSE 'inactive' END)
  ON CONFLICT (restaurant_id) DO UPDATE
  SET provider = EXCLUDED.provider, config = EXCLUDED.config, status = EXCLUDED.status;
END $function$;
REVOKE ALL ON FUNCTION public.set_pos_connection(uuid, text, jsonb, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_pos_connection(uuid, text, jsonb, boolean) TO authenticated;

CREATE FUNCTION public.claim_pos_orders(p_restaurant_id uuid, p_limit integer DEFAULT 10)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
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
REVOKE ALL ON FUNCTION public.claim_pos_orders(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_pos_orders(uuid, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.get_staff_floor(p_restaurant_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
          'pos_booked_at', o.pos_booked_at, 'pos_push_status', o.pos_push_status, 'pos_last_error', o.pos_last_error) ORDER BY o.created_at)
        FROM public.orders o WHERE o.session_id = s.id), '[]'::jsonb));
  END LOOP;
  RETURN v;
END $function$;

CREATE OR REPLACE FUNCTION public.get_staff_table_detail(p_table_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE t public.tables; s public.table_sessions;
BEGIN
  SELECT * INTO t FROM public.tables WHERE id = p_table_id;
  IF NOT FOUND OR NOT public.has_role(t.restaurant_id, ARRAY['owner','manager','waiter']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  s := public._current_session(t.id);
  RETURN jsonb_build_object(
    'table_id', t.id, 'number', t.number, 'area', t.area, 'qr_token', t.qr_token,
    'session', CASE WHEN s.id IS NULL THEN NULL ELSE jsonb_build_object('id', s.id, 'opened_at', s.open_at, 'confirmed', s.confirmed) END,
    'requests', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', q.id, 'type', q.type,
        'payment_preference', q.payment_preference, 'created_at', q.created_at) ORDER BY q.created_at)
      FROM public.service_requests q WHERE q.table_id = t.id AND q.status = 'open'), '[]'::jsonb),
    'rounds', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'order_id', o.id, 'round_number', o.round_number, 'status', o.status,
        'needs_confirmation', o.needs_confirmation, 'cancel_reason', o.cancel_reason, 'created_at', o.created_at,
        'ready_at', o.ready_at, 'pos_booked_at', o.pos_booked_at, 'by_staff', o.placed_by IS NOT NULL,
        'pos_push_status', o.pos_push_status, 'pos_last_error', o.pos_last_error,
        'items', (SELECT jsonb_agg(jsonb_build_object('name', oi.name_snapshot, 'quantity', oi.quantity,
                    'note', oi.note, 'options', oi.options, 'unit_price', oi.unit_price) ORDER BY oi.created_at)
                  FROM public.order_items oi WHERE oi.order_id = o.id)) ORDER BY o.round_number)
      FROM public.orders o WHERE o.session_id = s.id), '[]'::jsonb));
END $function$;