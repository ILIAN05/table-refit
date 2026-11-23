CREATE OR REPLACE FUNCTION public.admin_list_tables(p_restaurant_id uuid)
RETURNS TABLE(id uuid, number int, area text, qr_token text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.id, t.number, t.area, t.qr_token
  FROM public.tables t
  WHERE t.restaurant_id = p_restaurant_id
    AND t.active
    AND public.is_platform_admin()
  ORDER BY t.number;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_list_tables(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_tables(uuid) TO authenticated;