CREATE OR REPLACE FUNCTION public.set_ordering_enabled(p_restaurant_id uuid, p_enabled boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(p_restaurant_id, ARRAY['owner','manager','kitchen']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  UPDATE public.restaurants SET ordering_enabled = p_enabled WHERE id = p_restaurant_id;
END $$;
CREATE OR REPLACE FUNCTION public.set_item_availability(p_menu_item_id uuid, p_available boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.menu_items WHERE id = p_menu_item_id;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager','kitchen']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  UPDATE public.menu_items SET available = p_available WHERE id = p_menu_item_id;
END $$;
CREATE OR REPLACE FUNCTION public._current_session(_table_id uuid)
RETURNS public.table_sessions LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.table_sessions;
BEGIN
  SELECT * INTO v FROM public.table_sessions WHERE table_id = _table_id AND closed_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF v.last_activity_at < now() - interval '3 hours' THEN
    UPDATE public.table_sessions SET closed_at = now() WHERE id = v.id;
    UPDATE public.service_requests SET status = 'handled', handled_at = now(), handled_by = auth.uid()
    WHERE table_id = _table_id AND restaurant_id = v.restaurant_id AND status = 'open';
    RETURN NULL;
  END IF;
  RETURN v;
END $$;
-- Preserve the existing order engine verbatim except for the new group uniqueness check.
DO $migration$
DECLARE definition text; original text;
BEGIN
  original := pg_get_functiondef('public._place_order_core(uuid,jsonb,uuid,uuid)'::regprocedure);
  definition := replace(original, 'v_qty int; v_note text; v_opt_ids uuid[];', 'v_group_count int; v_qty int; v_note text; v_opt_ids uuid[];');
  definition := replace(definition, 'SELECT count(*), COALESCE(sum(o.price_delta), 0),', 'SELECT count(*), count(DISTINCT o.group_name), COALESCE(sum(o.price_delta), 0),');
  definition := replace(definition, 'INTO v_n, v_delta, v_opts', 'INTO v_n, v_group_count, v_delta, v_opts');
  definition := replace(definition, 'IF v_n <> COALESCE(array_length(v_opt_ids, 1), 0) THEN', 'IF v_n <> COALESCE(array_length(v_opt_ids, 1), 0) OR v_group_count <> v_n THEN');
  IF definition = original OR position('OR v_group_count <> v_n' in definition) = 0 THEN RAISE EXCEPTION 'Order engine hardening anchor missing'; END IF;
  EXECUTE definition;
END $migration$;
-- Validate standalone option edits too; serialize them with item edits.
DO $migration$
DECLARE definition text; original text;
BEGIN
  original := pg_get_functiondef('public.save_item_options(uuid,jsonb)'::regprocedure);
  definition := replace(original, 'WHERE id = p_menu_item_id;', 'WHERE id = p_menu_item_id FOR UPDATE;');
  definition := replace(definition, 'END $function$', $body$
  IF v_item.price + COALESCE((SELECT sum(least(0, cheapest)) FROM (
    SELECT min(price_delta) AS cheapest FROM public.menu_item_options
    WHERE menu_item_id = p_menu_item_id AND archived_at IS NULL GROUP BY group_name
  ) groups), 0) < 0 THEN RAISE EXCEPTION 'INVALID_OPTION' USING DETAIL = v_item.name; END IF;
END $function$$body$);
  IF definition = original OR position('sum(least(0, cheapest))' in definition) = 0 THEN RAISE EXCEPTION 'Options hardening anchor missing'; END IF;
  EXECUTE definition;
END $migration$;
DO $migration$
DECLARE definition text; original text;
BEGIN
  original := pg_get_functiondef('public.save_menu_item(uuid,jsonb)'::regprocedure);
  definition := replace(original, 'WHERE id = p_id;', 'WHERE id = p_id FOR UPDATE;');
  definition := replace(definition, '  RETURN v_id;', $body$
  IF p_data ? 'options' THEN
    PERFORM public.save_item_options(v_id, p_data->'options');
  END IF;
  IF v_price + COALESCE((SELECT sum(least(0, cheapest)) FROM (
    SELECT min(price_delta) AS cheapest FROM public.menu_item_options
    WHERE menu_item_id = v_id AND archived_at IS NULL GROUP BY group_name
  ) groups), 0) < 0 THEN RAISE EXCEPTION 'INVALID_OPTION'; END IF;
  RETURN v_id;$body$);
  IF definition = original OR position('PERFORM public.save_item_options' in definition) = 0 THEN RAISE EXCEPTION 'Atomic item save anchor missing'; END IF;
  EXECUTE definition;
END $migration$;
REVOKE ALL ON FUNCTION public._current_session(uuid), public._place_order_core(uuid,jsonb,uuid,uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_ordering_enabled(uuid,boolean), public.set_item_availability(uuid,boolean), public.save_menu_item(uuid,jsonb), public.save_item_options(uuid,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_ordering_enabled(uuid,boolean), public.set_item_availability(uuid,boolean), public.save_menu_item(uuid,jsonb), public.save_item_options(uuid,jsonb) TO authenticated;