ALTER TABLE public.restaurants
  ADD COLUMN account_status text NOT NULL DEFAULT 'trial' CHECK (account_status IN ('trial','active','suspended')),
  ADD COLUMN brand_color text CHECK (brand_color IS NULL OR brand_color ~ '^#[0-9a-fA-F]{6}$');
UPDATE public.restaurants SET account_status = 'active';

CREATE TABLE public.platform_admins (
  user_id uuid PRIMARY KEY,
  created_at timestamptz DEFAULT now()
);
GRANT ALL ON public.platform_admins TO service_role;
REVOKE ALL ON public.platform_admins FROM PUBLIC, anon, authenticated;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public._resolve_table(_token text)
 RETURNS tables
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v public.tables;
BEGIN
  SELECT * INTO v FROM public.tables WHERE qr_token = _token AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_TOKEN'; END IF;
  IF EXISTS (SELECT 1 FROM public.restaurants WHERE id = v.restaurant_id AND account_status = 'suspended') THEN
    RAISE EXCEPTION 'RESTAURANT_SUSPENDED';
  END IF;
  RETURN v;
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

CREATE OR REPLACE FUNCTION public.get_table_context(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE t public.tables; r public.restaurants; v_open boolean; v_reason text;
BEGIN
  t := public._resolve_table(p_token);
  SELECT * INTO r FROM public.restaurants WHERE id = t.restaurant_id;
  v_open := r.is_demo OR public._is_open_at(r.opening_hours, r.timezone, now());
  v_reason := CASE WHEN NOT r.ordering_enabled THEN 'paused' WHEN NOT v_open THEN 'closed' ELSE 'ok' END;
  RETURN jsonb_build_object(
    'restaurant', jsonb_build_object('name', r.name, 'logo_url', r.logo_url, 'brand_color', r.brand_color, 'is_demo', r.is_demo,
      'max_qty_per_line', r.max_qty_per_line, 'max_lines_per_order', r.max_lines_per_order),
    'table', jsonb_build_object('number', t.number, 'area', t.area),
    'ordering_enabled', r.ordering_enabled,
    'is_open_now', v_open,
    'accepting_orders', v_reason = 'ok',
    'reason', v_reason);
END $function$;

CREATE OR REPLACE FUNCTION public.update_restaurant_settings(p_restaurant_id uuid, p_settings jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_name text := btrim(p_settings->>'name');
  v_logo text := NULLIF(btrim(p_settings->>'logo_url'), '');
  v_hours jsonb := p_settings->'opening_hours';
  v_warn int; v_alert int; v_qty int; v_lines int; v_order boolean; v_conf boolean;
BEGIN
  IF NOT public.has_role(p_restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  BEGIN
    v_warn := (p_settings->>'kitchen_warn_minutes')::int;
    v_alert := (p_settings->>'kitchen_alert_minutes')::int;
    v_qty := (p_settings->>'max_qty_per_line')::int;
    v_lines := (p_settings->>'max_lines_per_order')::int;
    v_order := (p_settings->>'ordering_enabled')::boolean;
    v_conf := (p_settings->>'require_first_order_confirmation')::boolean;
  EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'INVALID_SETTINGS';
  END;
  IF v_name IS NULL OR char_length(v_name) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'INVALID_NAME'; END IF;
  IF v_logo IS NOT NULL AND position(('/restaurant-media/' || p_restaurant_id::text || '/') IN v_logo) = 0 THEN
    RAISE EXCEPTION 'INVALID_LOGO';
  END IF;
  IF NOT public._valid_opening_hours(v_hours) THEN RAISE EXCEPTION 'INVALID_HOURS'; END IF;
  IF v_warn IS NULL OR v_warn NOT BETWEEN 1 AND 120 OR v_alert IS NULL OR v_alert <= v_warn OR v_alert > 240 THEN
    RAISE EXCEPTION 'INVALID_KITCHEN_MINUTES';
  END IF;
  IF v_qty IS NULL OR v_qty NOT BETWEEN 1 AND 50 OR v_lines IS NULL OR v_lines NOT BETWEEN 1 AND 50 THEN
    RAISE EXCEPTION 'INVALID_LIMITS';
  END IF;
  IF v_order IS NULL OR v_conf IS NULL THEN RAISE EXCEPTION 'INVALID_SETTINGS'; END IF;
  IF p_settings ? 'brand_color' AND p_settings->'brand_color' <> 'null'::jsonb
     AND (jsonb_typeof(p_settings->'brand_color') <> 'string' OR
       (p_settings->>'brand_color' <> '' AND p_settings->>'brand_color' !~ '^#[0-9a-fA-F]{6}$')) THEN
    RAISE EXCEPTION 'INVALID_COLOR';
  END IF;
  UPDATE public.restaurants SET brand_color = CASE WHEN p_settings ? 'brand_color'
      THEN NULLIF(p_settings->>'brand_color', '') ELSE brand_color END, name = v_name, logo_url = v_logo, opening_hours = v_hours,
    kitchen_warn_minutes = v_warn, kitchen_alert_minutes = v_alert, max_qty_per_line = v_qty,
    max_lines_per_order = v_lines, ordering_enabled = v_order, require_first_order_confirmation = v_conf
  WHERE id = p_restaurant_id;
END $function$;

CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.platform_admins WHERE user_id = auth.uid())
$$;
REVOKE ALL ON FUNCTION public.is_platform_admin() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_platform_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_restaurants()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object(
    'id',r.id,'name',r.name,'is_demo',r.is_demo,'account_status',r.account_status,'created_at',r.created_at,
    'owner_emails',COALESCE((SELECT jsonb_agg(u.email ORDER BY u.email) FROM public.restaurant_members m
      JOIN auth.users u ON u.id=m.user_id WHERE m.restaurant_id=r.id AND m.role='owner'),'[]'::jsonb),
    'active_table_count',(SELECT count(*) FROM public.tables t WHERE t.restaurant_id=r.id AND t.active),
    'orders_last_30_days',(SELECT count(*) FROM public.orders o WHERE o.restaurant_id=r.id AND o.created_at >= now()-interval '30 days')
  ) ORDER BY r.name,r.id) FROM public.restaurants r),'[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.admin_create_restaurant(p_name text, p_owner_user_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'INVALID_NAME'; END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id=p_owner_user_id) THEN RAISE EXCEPTION 'USER_NOT_FOUND'; END IF;
  INSERT INTO public.restaurants(name,is_demo,account_status,require_first_order_confirmation)
    VALUES(btrim(p_name),false,'trial',true) RETURNING id INTO v_id;
  INSERT INTO public.restaurant_members(restaurant_id,user_id,role) VALUES(v_id,p_owner_user_id,'owner');
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.admin_set_account_status(p_restaurant_id uuid, p_status text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_status IS NULL OR p_status NOT IN ('trial','active','suspended') THEN RAISE EXCEPTION 'INVALID_STATUS'; END IF;
  UPDATE public.restaurants SET account_status=p_status WHERE id=p_restaurant_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.admin_find_user_id(p_email text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM auth.users WHERE lower(email)=lower(p_email) ORDER BY id LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.admin_find_user_id(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_find_user_id(text) TO service_role;

REVOKE ALL ON FUNCTION public.admin_list_restaurants(), public.admin_create_restaurant(text,uuid),
  public.admin_set_account_status(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_restaurants(), public.admin_create_restaurant(text,uuid),
  public.admin_set_account_status(uuid,text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.create_restaurant(text) FROM PUBLIC, anon, authenticated;

DROP POLICY "owner adds members" ON public.restaurant_members;
DROP POLICY "owner updates members" ON public.restaurant_members;
DROP POLICY "owner deletes members" ON public.restaurant_members;
REVOKE INSERT, UPDATE, DELETE ON public.restaurant_members FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.get_restaurant_members(p_restaurant_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(p_restaurant_id,ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('id',m.id,'user_id',m.user_id,'email',u.email,
    'role',m.role,'created_at',m.created_at,'status',CASE WHEN u.last_sign_in_at IS NULL THEN 'invited' ELSE 'active' END)
    ORDER BY m.role,u.email,m.id)
    FROM public.restaurant_members m JOIN auth.users u ON u.id=m.user_id WHERE m.restaurant_id=p_restaurant_id),'[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.add_restaurant_member(p_restaurant_id uuid, p_user_id uuid, p_role public.member_role)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Serialise membership mutations per restaurant, including last-owner changes.
  PERFORM 1 FROM public.restaurants WHERE id=p_restaurant_id FOR UPDATE;
  IF p_role IS NULL OR NOT (public.has_role(p_restaurant_id,ARRAY['owner']::public.member_role[])
    OR (public.has_role(p_restaurant_id,ARRAY['manager']::public.member_role[]) AND p_role IN ('waiter','kitchen'))) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id=p_user_id) THEN RAISE EXCEPTION 'USER_NOT_FOUND'; END IF;
  IF EXISTS (SELECT 1 FROM public.restaurant_members WHERE restaurant_id=p_restaurant_id AND user_id=p_user_id) THEN
    RAISE EXCEPTION 'MEMBER_EXISTS';
  END IF;
  IF (SELECT count(*) FROM public.restaurant_members WHERE restaurant_id=p_restaurant_id)>=50 THEN RAISE EXCEPTION 'MEMBER_LIMIT'; END IF;
  INSERT INTO public.restaurant_members(restaurant_id,user_id,role) VALUES(p_restaurant_id,p_user_id,p_role);
END $$;

CREATE OR REPLACE FUNCTION public.set_member_role(p_member_id uuid, p_role public.member_role)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m public.restaurant_members;
BEGIN
  SELECT * INTO m FROM public.restaurant_members WHERE id=p_member_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  PERFORM 1 FROM public.restaurants WHERE id=m.restaurant_id FOR UPDATE;
  SELECT * INTO m FROM public.restaurant_members WHERE id=p_member_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF p_role IS NULL OR NOT (public.has_role(m.restaurant_id,ARRAY['owner']::public.member_role[])
    OR (public.has_role(m.restaurant_id,ARRAY['manager']::public.member_role[]) AND m.role IN ('waiter','kitchen') AND p_role IN ('waiter','kitchen'))) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  UPDATE public.restaurant_members SET role=p_role WHERE id=p_member_id;
END $$;

CREATE OR REPLACE FUNCTION public.remove_restaurant_member(p_member_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m public.restaurant_members;
BEGIN
  SELECT * INTO m FROM public.restaurant_members WHERE id=p_member_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  PERFORM 1 FROM public.restaurants WHERE id=m.restaurant_id FOR UPDATE;
  SELECT * INTO m FROM public.restaurant_members WHERE id=p_member_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT (public.has_role(m.restaurant_id,ARRAY['owner']::public.member_role[])
    OR (public.has_role(m.restaurant_id,ARRAY['manager']::public.member_role[]) AND m.role IN ('waiter','kitchen'))) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  DELETE FROM public.restaurant_members WHERE id=p_member_id;
END $$;

REVOKE ALL ON FUNCTION public.get_restaurant_members(uuid), public.add_restaurant_member(uuid,uuid,public.member_role),
  public.set_member_role(uuid,public.member_role), public.remove_restaurant_member(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_restaurant_members(uuid), public.add_restaurant_member(uuid,uuid,public.member_role),
  public.set_member_role(uuid,public.member_role), public.remove_restaurant_member(uuid) TO authenticated;