DROP POLICY IF EXISTS "members read" ON public.inventory_items;
DROP POLICY IF EXISTS "members read" ON public.recipe_lines;
DROP POLICY IF EXISTS "members read" ON public.stock_movements;
CREATE POLICY "owners and managers read" ON public.inventory_items FOR SELECT TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner','manager']::public.member_role[]));
CREATE POLICY "owners and managers read" ON public.recipe_lines FOR SELECT TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner','manager']::public.member_role[]));
CREATE POLICY "owners and managers read" ON public.stock_movements FOR SELECT TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner','manager']::public.member_role[]));