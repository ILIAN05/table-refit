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
    'session', CASE WHEN s.id IS NULL THEN NULL ELSE jsonb_build_object('id', s.id, 'opened_at', s.opened_at, 'confirmed', s.confirmed) END,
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