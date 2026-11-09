-- ===== Direct writes removed: RPC only =====
DROP POLICY IF EXISTS "owner/manager update restaurant" ON public.restaurants;
DROP POLICY IF EXISTS "owner/manager insert" ON public.tables;
DROP POLICY IF EXISTS "owner/manager update" ON public.tables;
DROP POLICY IF EXISTS "owner/manager delete" ON public.tables;
REVOKE INSERT, UPDATE, DELETE ON public.restaurants FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.tables FROM authenticated;

-- ===== Opening hours validation =====
CREATE OR REPLACE FUNCTION public._valid_opening_hours(_h jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE k text; slots jsonb; a jsonb; b jsonb; s1 int; e1 int; s2 int; e2 int; i int; j int;
  re text := '^([01][0-9]|2[0-3]):[0-5][0-9]$';
BEGIN
  IF _h IS NULL OR jsonb_typeof(_h) <> 'object' THEN RETURN false; END IF;
  FOR k, slots IN SELECT * FROM jsonb_each(_h) LOOP
    IF k NOT IN ('mon','tue','wed','thu','fri','sat','sun') THEN RETURN false; END IF;
    IF jsonb_typeof(slots) <> 'array' OR jsonb_array_length(slots) > 4 THEN RETURN false; END IF;
    FOR i IN 0 .. jsonb_array_length(slots) - 1 LOOP
      a := slots->i;
      IF jsonb_typeof(a) <> 'array' OR jsonb_array_length(a) <> 2
         OR NOT (a->>0 ~ re) OR NOT (a->>1 ~ re) OR a->>0 = a->>1 THEN RETURN false; END IF;
    END LOOP;
    FOR i IN 0 .. jsonb_array_length(slots) - 1 LOOP
      a := slots->i;
      s1 := extract(epoch FROM (a->>0)::time)::int / 60; e1 := extract(epoch FROM (a->>1)::time)::int / 60;
      IF e1 <= s1 THEN e1 := e1 + 1440; END IF;
      FOR j IN i + 1 .. jsonb_array_length(slots) - 1 LOOP
        b := slots->j;
        s2 := extract(epoch FROM (b->>0)::time)::int / 60; e2 := extract(epoch FROM (b->>1)::time)::int / 60;
        IF e2 <= s2 THEN e2 := e2 + 1440; END IF;
        IF s1 < e2 AND s2 < e1 THEN RETURN false; END IF;
      END LOOP;
    END LOOP;
  END LOOP;
  RETURN true;
END $$;

-- ===== Settings =====
CREATE OR REPLACE FUNCTION public.update_restaurant_settings(p_restaurant_id uuid, p_settings jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  UPDATE public.restaurants SET name = v_name, logo_url = v_logo, opening_hours = v_hours,
    kitchen_warn_minutes = v_warn, kitchen_alert_minutes = v_alert, max_qty_per_line = v_qty,
    max_lines_per_order = v_lines, ordering_enabled = v_order, require_first_order_confirmation = v_conf
  WHERE id = p_restaurant_id;
END $$;
REVOKE ALL ON FUNCTION public.update_restaurant_settings(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_restaurant_settings(uuid, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_my_dashboard_restaurants()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'role', m.role) ORDER BY r.name), '[]'::jsonb)
  FROM public.restaurant_members m JOIN public.restaurants r ON r.id = m.restaurant_id
  WHERE m.user_id = auth.uid() AND m.role IN ('owner','manager');
$$;
REVOKE ALL ON FUNCTION public.get_my_dashboard_restaurants() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_dashboard_restaurants() TO authenticated;

-- ===== Tables =====
CREATE OR REPLACE FUNCTION public._check_table_fields(_number int, _area text)
RETURNS void LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
BEGIN
  IF _number IS NULL OR _number NOT BETWEEN 1 AND 999 THEN RAISE EXCEPTION 'INVALID_TABLE_NUMBER'; END IF;
  IF char_length(_area) > 40 THEN RAISE EXCEPTION 'AREA_TOO_LONG'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.create_table(p_restaurant_id uuid, p_number int, p_area text DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF NOT public.has_role(p_restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  PERFORM public._check_table_fields(p_number, NULLIF(btrim(p_area), ''));
  BEGIN
    INSERT INTO public.tables (restaurant_id, number, area) VALUES (p_restaurant_id, p_number, NULLIF(btrim(p_area), ''))
    RETURNING id INTO v_id;
  EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'TABLE_NUMBER_TAKEN';
  END;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.update_table(p_table_id uuid, p_number int, p_area text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.tables WHERE id = p_table_id;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  PERFORM public._check_table_fields(p_number, NULLIF(btrim(p_area), ''));
  BEGIN
    UPDATE public.tables SET number = p_number, area = NULLIF(btrim(p_area), '') WHERE id = p_table_id;
  EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'TABLE_NUMBER_TAKEN';
  END;
END $$;

CREATE OR REPLACE FUNCTION public.set_table_active(p_table_id uuid, p_active boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.tables WHERE id = p_table_id;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_active IS NULL THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  UPDATE public.tables SET active = p_active WHERE id = p_table_id;
END $$;

CREATE OR REPLACE FUNCTION public.delete_table(p_table_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  SELECT restaurant_id INTO v_rest FROM public.tables WHERE id = p_table_id FOR UPDATE;
  IF v_rest IS NULL OR NOT public.has_role(v_rest, ARRAY['owner']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF EXISTS (SELECT 1 FROM public.orders WHERE table_id = p_table_id)
     OR EXISTS (SELECT 1 FROM public.table_sessions WHERE table_id = p_table_id)
     OR EXISTS (SELECT 1 FROM public.service_requests WHERE table_id = p_table_id) THEN
    RAISE EXCEPTION 'TABLE_HAS_HISTORY';
  END IF;
  DELETE FROM public.tables WHERE id = p_table_id;
END $$;

REVOKE ALL ON FUNCTION public._valid_opening_hours(jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._check_table_fields(int, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_table(uuid, int, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.update_table(uuid, int, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_table_active(uuid, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.delete_table(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_table(uuid, int, text), public.update_table(uuid, int, text),
  public.set_table_active(uuid, boolean), public.delete_table(uuid) TO authenticated;

-- ===== Storage: restaurant-media, files under <restaurant_id>/ =====
CREATE OR REPLACE FUNCTION public._media_restaurant(_name text)
RETURNS uuid LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN split_part(_name, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
              AND split_part(_name, '/', 2) IN ('logo','menu')
              AND lower(regexp_replace(_name, '^.*\.', '')) IN ('png','jpg','jpeg','webp')
         THEN split_part(_name, '/', 1)::uuid END;
$$;
GRANT EXECUTE ON FUNCTION public._media_restaurant(text) TO authenticated;

CREATE POLICY "media insert by owner/manager" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'restaurant-media'
    AND public.has_role(public._media_restaurant(name), ARRAY['owner','manager']::public.member_role[]));
CREATE POLICY "media update by owner/manager" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'restaurant-media'
    AND public.has_role(public._media_restaurant(name), ARRAY['owner','manager']::public.member_role[]))
  WITH CHECK (bucket_id = 'restaurant-media'
    AND public.has_role(public._media_restaurant(name), ARRAY['owner','manager']::public.member_role[]));
CREATE POLICY "media delete by owner/manager" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'restaurant-media'
    AND public.has_role(public._media_restaurant(name), ARRAY['owner','manager']::public.member_role[]));
CREATE POLICY "media read by owner/manager" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'restaurant-media'
    AND public.has_role(public._media_restaurant(name), ARRAY['owner','manager']::public.member_role[]));