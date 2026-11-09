CREATE OR REPLACE FUNCTION public._parse_allergens(_v jsonb)
RETURNS public.allergen[] LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE v_out public.allergen[] := '{}'; v_txt text;
BEGIN
  IF _v IS NULL OR jsonb_typeof(_v) = 'null' THEN RETURN v_out; END IF;
  IF jsonb_typeof(_v) <> 'array' THEN RAISE EXCEPTION 'INVALID_ALLERGEN'; END IF;
  FOR v_txt IN SELECT jsonb_array_elements_text(_v) LOOP
    IF NOT v_txt = ANY(enum_range(NULL::public.allergen)::text[]) THEN RAISE EXCEPTION 'INVALID_ALLERGEN'; END IF;
    IF NOT v_txt::public.allergen = ANY(v_out) THEN v_out := v_out || v_txt::public.allergen; END IF;
  END LOOP;
  RETURN v_out;
END $$;
REVOKE ALL ON FUNCTION public._parse_allergens(jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.save_menu_item(p_id uuid, p_data jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_cat public.menu_categories; v_old public.menu_items; v_price numeric; v_img text; v_all public.allergen[]; v_id uuid;
BEGIN
  SELECT * INTO v_cat FROM public.menu_categories WHERE id = (p_data->>'category_id')::uuid;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  IF NOT public.has_role(v_cat.restaurant_id, ARRAY['owner','manager']::public.member_role[]) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_id IS NOT NULL THEN
    SELECT * INTO v_old FROM public.menu_items WHERE id = p_id;
    IF NOT FOUND OR v_old.restaurant_id <> v_cat.restaurant_id THEN RAISE EXCEPTION 'NOT_FOUND'; END IF;
  END IF;
  BEGIN v_price := (p_data->>'price')::numeric; EXCEPTION WHEN others THEN RAISE EXCEPTION 'INVALID_PRICE'; END;
  IF v_price IS NULL OR v_price < 0 OR v_price > 999.99 OR v_price <> round(v_price, 2) THEN RAISE EXCEPTION 'INVALID_PRICE'; END IF;
  v_img := NULLIF(btrim(p_data->>'image_url'), '');
  IF v_img IS NOT NULL AND v_img !~ ('/storage/v1/object/public/restaurant-media/' || v_cat.restaurant_id::text || '/menu/[^/]+$') THEN
    RAISE EXCEPTION 'INVALID_IMAGE';
  END IF;
  v_all := public._parse_allergens(p_data->'allergens');
  IF p_id IS NULL THEN
    INSERT INTO public.menu_items (restaurant_id, category_id, name, name_fr, name_en, description, description_fr, description_en,
      price, image_url, allergens, available, sort_order)
    VALUES (v_cat.restaurant_id, v_cat.id, public._menu_text(p_data,'name',80,true), public._menu_text(p_data,'name_fr',80,false),
      public._menu_text(p_data,'name_en',80,false), public._menu_text(p_data,'description',500,false),
      public._menu_text(p_data,'description_fr',500,false), public._menu_text(p_data,'description_en',500,false),
      v_price, v_img, v_all, COALESCE((p_data->>'available')::boolean, true),
      (SELECT COALESCE(max(sort_order),0)+1 FROM public.menu_items WHERE category_id = v_cat.id))
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.menu_items SET category_id = v_cat.id,
      name = public._menu_text(p_data,'name',80,true), name_fr = public._menu_text(p_data,'name_fr',80,false),
      name_en = public._menu_text(p_data,'name_en',80,false), description = public._menu_text(p_data,'description',500,false),
      description_fr = public._menu_text(p_data,'description_fr',500,false), description_en = public._menu_text(p_data,'description_en',500,false),
      price = v_price, image_url = v_img, allergens = v_all,
      available = COALESCE((p_data->>'available')::boolean, available),
      sort_order = CASE WHEN v_old.category_id = v_cat.id THEN sort_order
        ELSE (SELECT COALESCE(max(sort_order),0)+1 FROM public.menu_items WHERE category_id = v_cat.id) END
    WHERE id = p_id RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END $$;