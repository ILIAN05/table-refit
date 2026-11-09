ALTER PUBLICATION supabase_realtime ADD TABLE public.orders, public.order_items, public.menu_items, public.restaurants;

-- Lets a signed-in user join the demo restaurant as kitchen (only is_demo restaurants).
CREATE OR REPLACE FUNCTION public.join_demo_restaurant()
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rest uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'NOT_AUTHENTICATED'; END IF;
  SELECT id INTO v_rest FROM public.restaurants WHERE is_demo ORDER BY created_at LIMIT 1;
  IF v_rest IS NULL THEN RAISE EXCEPTION 'NOT_DEMO'; END IF;
  INSERT INTO public.restaurant_members (restaurant_id, user_id, role)
  VALUES (v_rest, auth.uid(), 'kitchen')
  ON CONFLICT (user_id, restaurant_id) DO NOTHING;
  RETURN v_rest;
END $$;
REVOKE ALL ON FUNCTION public.join_demo_restaurant() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_demo_restaurant() TO authenticated;
