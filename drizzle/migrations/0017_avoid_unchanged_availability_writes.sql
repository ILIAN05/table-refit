CREATE OR REPLACE FUNCTION public._recompute_sold_out(_menu_item_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  WITH availability AS MATERIALIZED (
    SELECT EXISTS (
      SELECT 1 FROM public.recipe_lines rl
      JOIN public.inventory_items ii ON ii.id = rl.inventory_item_id
      WHERE rl.menu_item_id = _menu_item_id AND ii.current_stock < rl.quantity_per_portion
    ) AS sold_out
  )
  UPDATE public.menu_items mi
  SET sold_out = a.sold_out
  FROM availability a
  WHERE mi.id = _menu_item_id AND mi.sold_out IS DISTINCT FROM a.sold_out;
$function$;
REVOKE EXECUTE ON FUNCTION public._recompute_sold_out(uuid) FROM PUBLIC, anon, authenticated;