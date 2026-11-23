CREATE OR REPLACE FUNCTION public.admin_list_tables(p_restaurant_id uuid)
RETURNS TABLE(id uuid, number int, area text, qr_token text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  RETURN QUERY
  SELECT t.id, t.number, t.area, t.qr_token
  FROM public.tables t
  WHERE t.restaurant_id = p_restaurant_id
    AND t.active
  ORDER BY t.number;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_list_tables(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_tables(uuid) TO authenticated;