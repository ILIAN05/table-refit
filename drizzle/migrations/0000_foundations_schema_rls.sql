-- ===== Enums =====
CREATE TYPE public.member_role AS ENUM ('owner','manager','waiter','kitchen');
CREATE TYPE public.station AS ENUM ('kitchen','bar');
CREATE TYPE public.order_status AS ENUM ('new','in_preparation','ready','served','cancelled');
CREATE TYPE public.service_request_type AS ENUM ('call_waiter','request_bill');
CREATE TYPE public.payment_preference AS ENUM ('cash','card');
CREATE TYPE public.service_request_status AS ENUM ('open','handled');
CREATE TYPE public.stock_reason AS ENUM ('order','cancellation','delivery','manual_correction','pos_sync');
CREATE TYPE public.allergen AS ENUM ('gluten','crustaceans','eggs','fish','peanuts','soybeans','milk','nuts','celery','mustard','sesame','sulphites','lupin','molluscs');

-- ===== Tables =====
CREATE TABLE public.restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE,
  logo_url text,
  ordering_enabled boolean NOT NULL DEFAULT true,
  opening_hours jsonb NOT NULL DEFAULT '{}'::jsonb,
  timezone text NOT NULL DEFAULT 'Europe/Brussels',
  kitchen_warn_minutes int NOT NULL DEFAULT 10 CHECK (kitchen_warn_minutes > 0),
  kitchen_alert_minutes int NOT NULL DEFAULT 20 CHECK (kitchen_alert_minutes > 0),
  require_first_order_confirmation boolean NOT NULL DEFAULT false,
  max_qty_per_line int NOT NULL DEFAULT 10 CHECK (max_qty_per_line BETWEEN 1 AND 100),
  max_lines_per_order int NOT NULL DEFAULT 20 CHECK (max_lines_per_order BETWEEN 1 AND 100),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.restaurant_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role public.member_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, restaurant_id)
);
CREATE INDEX ON public.restaurant_members (restaurant_id);

CREATE TABLE public.tables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  number int NOT NULL,
  area text,
  qr_token text NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::text,'-',''),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, number),
  UNIQUE (restaurant_id, id)
);

CREATE TABLE public.menu_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name text NOT NULL, name_fr text, name_en text,
  station public.station NOT NULL DEFAULT 'kitchen',
  sort_order int NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, id)
);

CREATE TABLE public.menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  category_id uuid NOT NULL,
  name text NOT NULL, name_fr text, name_en text,
  description text, description_fr text, description_en text,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  image_url text,
  allergens public.allergen[] NOT NULL DEFAULT '{}',
  available boolean NOT NULL DEFAULT true,
  sold_out boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, id),
  FOREIGN KEY (restaurant_id, category_id) REFERENCES public.menu_categories(restaurant_id, id) ON DELETE CASCADE
);
CREATE INDEX ON public.menu_items (category_id);

CREATE TABLE public.menu_item_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  menu_item_id uuid NOT NULL,
  group_name text NOT NULL, group_name_fr text, group_name_en text,
  name text NOT NULL, name_fr text, name_en text,
  price_delta numeric(10,2) NOT NULL DEFAULT 0,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (restaurant_id, menu_item_id) REFERENCES public.menu_items(restaurant_id, id) ON DELETE CASCADE
);
CREATE INDEX ON public.menu_item_options (menu_item_id);

CREATE TABLE public.table_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  table_id uuid NOT NULL,
  opened_at timestamptz NOT NULL DEFAULT now(),
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz,
  closed_by uuid,
  confirmed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, id),
  FOREIGN KEY (restaurant_id, table_id) REFERENCES public.tables(restaurant_id, id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX table_sessions_one_open ON public.table_sessions (table_id) WHERE closed_at IS NULL;
CREATE INDEX ON public.table_sessions (restaurant_id);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  session_id uuid NOT NULL,
  table_id uuid NOT NULL,
  round_number int NOT NULL,
  client_request_id uuid NOT NULL,
  status public.order_status NOT NULL DEFAULT 'new',
  needs_confirmation boolean NOT NULL DEFAULT false,
  cancel_reason text,
  placed_by uuid,
  in_preparation_at timestamptz,
  ready_at timestamptz,
  served_at timestamptz,
  cancelled_at timestamptz,
  pos_booked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (table_id, client_request_id),
  UNIQUE (restaurant_id, id),
  FOREIGN KEY (restaurant_id, session_id) REFERENCES public.table_sessions(restaurant_id, id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id, table_id) REFERENCES public.tables(restaurant_id, id) ON DELETE CASCADE
);
CREATE INDEX ON public.orders (restaurant_id, status);
CREATE INDEX ON public.orders (session_id);
CREATE INDEX ON public.orders (table_id, created_at);

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  order_id uuid NOT NULL,
  menu_item_id uuid NOT NULL,
  name_snapshot text NOT NULL,
  quantity int NOT NULL CHECK (quantity BETWEEN 1 AND 100),
  note text CHECK (note IS NULL OR char_length(note) <= 200),
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  unit_price numeric(10,2) NOT NULL CHECK (unit_price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (restaurant_id, order_id) REFERENCES public.orders(restaurant_id, id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id, menu_item_id) REFERENCES public.menu_items(restaurant_id, id)
);
CREATE INDEX ON public.order_items (order_id);
CREATE INDEX ON public.order_items (restaurant_id);

CREATE TABLE public.service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  table_id uuid NOT NULL,
  session_id uuid,
  type public.service_request_type NOT NULL,
  payment_preference public.payment_preference,
  status public.service_request_status NOT NULL DEFAULT 'open',
  handled_at timestamptz,
  handled_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (payment_preference IS NULL OR type = 'request_bill'),
  FOREIGN KEY (restaurant_id, table_id) REFERENCES public.tables(restaurant_id, id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id, session_id) REFERENCES public.table_sessions(restaurant_id, id) ON DELETE SET NULL (session_id)
);
CREATE INDEX ON public.service_requests (restaurant_id, status);
CREATE INDEX ON public.service_requests (table_id, type, created_at);

CREATE TABLE public.inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name text NOT NULL,
  unit text NOT NULL DEFAULT 'st',
  current_stock numeric(12,3) NOT NULL DEFAULT 0,
  low_stock_threshold numeric(12,3) NOT NULL DEFAULT 0,
  reset_stock numeric(12,3),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, id)
);
COMMENT ON COLUMN public.inventory_items.reset_stock IS 'Stock level restored by reset_demo() on demo restaurants';

CREATE TABLE public.recipe_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  menu_item_id uuid NOT NULL,
  inventory_item_id uuid NOT NULL,
  quantity_per_portion numeric(12,3) NOT NULL CHECK (quantity_per_portion > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (menu_item_id, inventory_item_id),
  FOREIGN KEY (restaurant_id, menu_item_id) REFERENCES public.menu_items(restaurant_id, id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id, inventory_item_id) REFERENCES public.inventory_items(restaurant_id, id) ON DELETE CASCADE
);
CREATE INDEX ON public.recipe_lines (inventory_item_id);

CREATE TABLE public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  inventory_item_id uuid NOT NULL,
  delta numeric(12,3) NOT NULL,
  reason public.stock_reason NOT NULL,
  order_id uuid,
  created_by uuid,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (restaurant_id, inventory_item_id) REFERENCES public.inventory_items(restaurant_id, id) ON DELETE CASCADE
);
CREATE INDEX ON public.stock_movements (inventory_item_id, created_at);
CREATE INDEX ON public.stock_movements (restaurant_id);

CREATE TABLE public.pos_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL UNIQUE REFERENCES public.restaurants(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'manual',
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','error')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, id)
);

CREATE TABLE public.pos_sync_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  connection_id uuid NOT NULL,
  order_id uuid,
  action text NOT NULL,
  payload jsonb,
  response jsonb,
  success boolean NOT NULL DEFAULT false,
  attempt int NOT NULL DEFAULT 1,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (restaurant_id, connection_id) REFERENCES public.pos_connections(restaurant_id, id) ON DELETE CASCADE
);
CREATE INDEX ON public.pos_sync_log (restaurant_id, created_at);

-- ===== Grants (anon gets nothing on tables) =====
REVOKE ALL ON public.restaurants, public.restaurant_members, public.tables, public.menu_categories,
  public.menu_items, public.menu_item_options, public.table_sessions, public.orders, public.order_items,
  public.service_requests, public.inventory_items, public.recipe_lines, public.stock_movements,
  public.pos_connections, public.pos_sync_log FROM anon;

GRANT SELECT ON public.restaurants, public.restaurant_members, public.tables, public.menu_categories,
  public.menu_items, public.menu_item_options, public.table_sessions, public.orders, public.order_items,
  public.service_requests, public.inventory_items, public.recipe_lines, public.stock_movements,
  public.pos_connections, public.pos_sync_log TO authenticated;
GRANT UPDATE ON public.restaurants TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.restaurant_members, public.tables, public.menu_categories,
  public.menu_items, public.menu_item_options, public.inventory_items, public.recipe_lines,
  public.pos_connections TO authenticated;
GRANT ALL ON public.restaurants, public.restaurant_members, public.tables, public.menu_categories,
  public.menu_items, public.menu_item_options, public.table_sessions, public.orders, public.order_items,
  public.service_requests, public.inventory_items, public.recipe_lines, public.stock_movements,
  public.pos_connections, public.pos_sync_log TO service_role;

-- ===== RLS =====
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.table_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_sync_log ENABLE ROW LEVEL SECURITY;

-- ===== Helper functions =====
CREATE OR REPLACE FUNCTION public.is_member(_restaurant_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.restaurant_members
                 WHERE restaurant_id = _restaurant_id AND user_id = auth.uid())
$$;

CREATE OR REPLACE FUNCTION public.has_role(_restaurant_id uuid, _roles public.member_role[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.restaurant_members
                 WHERE restaurant_id = _restaurant_id AND user_id = auth.uid() AND role = ANY(_roles))
$$;

REVOKE ALL ON FUNCTION public.is_member(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.member_role[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_member(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.member_role[]) TO authenticated, service_role;

-- ===== Policies =====
CREATE POLICY "members read restaurant" ON public.restaurants FOR SELECT TO authenticated
  USING (public.is_member(id));
CREATE POLICY "owner/manager update restaurant" ON public.restaurants FOR UPDATE TO authenticated
  USING (public.has_role(id, ARRAY['owner','manager']::public.member_role[]))
  WITH CHECK (public.has_role(id, ARRAY['owner','manager']::public.member_role[]));

CREATE POLICY "members read members" ON public.restaurant_members FOR SELECT TO authenticated
  USING (public.is_member(restaurant_id));
CREATE POLICY "owner adds members" ON public.restaurant_members FOR INSERT TO authenticated
  WITH CHECK (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[])
    OR (public.has_role(restaurant_id, ARRAY['manager']::public.member_role[]) AND role IN ('waiter','kitchen')));
CREATE POLICY "owner updates members" ON public.restaurant_members FOR UPDATE TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[]))
  WITH CHECK (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[]));
CREATE POLICY "owner deletes members" ON public.restaurant_members FOR DELETE TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[]));

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['tables','menu_categories','menu_items','menu_item_options','inventory_items','recipe_lines'] LOOP
    EXECUTE format('CREATE POLICY "members read" ON public.%I FOR SELECT TO authenticated USING (public.is_member(restaurant_id))', t);
    EXECUTE format('CREATE POLICY "owner/manager insert" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.has_role(restaurant_id, ARRAY[''owner'',''manager'']::public.member_role[]))', t);
    EXECUTE format('CREATE POLICY "owner/manager update" ON public.%I FOR UPDATE TO authenticated USING (public.has_role(restaurant_id, ARRAY[''owner'',''manager'']::public.member_role[])) WITH CHECK (public.has_role(restaurant_id, ARRAY[''owner'',''manager'']::public.member_role[]))', t);
    EXECUTE format('CREATE POLICY "owner/manager delete" ON public.%I FOR DELETE TO authenticated USING (public.has_role(restaurant_id, ARRAY[''owner'',''manager'']::public.member_role[]))', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['table_sessions','orders','order_items','service_requests','stock_movements'] LOOP
    EXECUTE format('CREATE POLICY "members read" ON public.%I FOR SELECT TO authenticated USING (public.is_member(restaurant_id))', t);
  END LOOP;
END $$;

CREATE POLICY "owner/manager read pos" ON public.pos_connections FOR SELECT TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner','manager']::public.member_role[]));
CREATE POLICY "owner insert pos" ON public.pos_connections FOR INSERT TO authenticated
  WITH CHECK (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[]));
CREATE POLICY "owner update pos" ON public.pos_connections FOR UPDATE TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[]))
  WITH CHECK (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[]));
CREATE POLICY "owner delete pos" ON public.pos_connections FOR DELETE TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner']::public.member_role[]));
CREATE POLICY "owner/manager read pos log" ON public.pos_sync_log FOR SELECT TO authenticated
  USING (public.has_role(restaurant_id, ARRAY['owner','manager']::public.member_role[]));

-- ===== Triggers =====
CREATE OR REPLACE FUNCTION public._touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['restaurants','tables','menu_categories','menu_items','orders','inventory_items','pos_connections'] LOOP
    EXECUTE format('CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public._touch_updated_at()', t);
  END LOOP;
END $$;

-- is_demo can only change through migrations / service role
CREATE OR REPLACE FUNCTION public._protect_is_demo()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.is_demo IS DISTINCT FROM OLD.is_demo AND current_user IN ('authenticated','anon') THEN
    RAISE EXCEPTION 'IS_DEMO_READ_ONLY';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_is_demo BEFORE UPDATE ON public.restaurants
  FOR EACH ROW EXECUTE FUNCTION public._protect_is_demo();

-- a restaurant always keeps at least one owner
CREATE OR REPLACE FUNCTION public._protect_last_owner()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF OLD.role = 'owner'
     AND (TG_OP = 'DELETE' OR NEW.role <> 'owner')
     AND EXISTS (SELECT 1 FROM public.restaurants WHERE id = OLD.restaurant_id)
     AND NOT EXISTS (SELECT 1 FROM public.restaurant_members
                     WHERE restaurant_id = OLD.restaurant_id AND role = 'owner' AND id <> OLD.id) THEN
    RAISE EXCEPTION 'LAST_OWNER';
  END IF;
  RETURN COALESCE(NEW, OLD);
END $$;
CREATE TRIGGER protect_last_owner BEFORE UPDATE OR DELETE ON public.restaurant_members
  FOR EACH ROW EXECUTE FUNCTION public._protect_last_owner();

-- sold-out recompute from stock
CREATE OR REPLACE FUNCTION public._recompute_sold_out(_menu_item_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.menu_items mi
  SET sold_out = EXISTS (
    SELECT 1 FROM public.recipe_lines rl
    JOIN public.inventory_items ii ON ii.id = rl.inventory_item_id
    WHERE rl.menu_item_id = mi.id AND ii.current_stock < rl.quantity_per_portion)
  WHERE mi.id = _menu_item_id;
$$;

CREATE OR REPLACE FUNCTION public._on_stock_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m uuid;
BEGIN
  FOR m IN SELECT menu_item_id FROM public.recipe_lines WHERE inventory_item_id = NEW.id LOOP
    PERFORM public._recompute_sold_out(m);
  END LOOP;
  RETURN NEW;
END $$;
CREATE TRIGGER on_stock_change AFTER UPDATE OF current_stock ON public.inventory_items
  FOR EACH ROW EXECUTE FUNCTION public._on_stock_change();

CREATE OR REPLACE FUNCTION public._on_recipe_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public._recompute_sold_out(COALESCE(NEW.menu_item_id, OLD.menu_item_id));
  RETURN COALESCE(NEW, OLD);
END $$;
CREATE TRIGGER on_recipe_change AFTER INSERT OR UPDATE OR DELETE ON public.recipe_lines
  FOR EACH ROW EXECUTE FUNCTION public._on_recipe_change();

REVOKE ALL ON FUNCTION public._touch_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._protect_is_demo() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._protect_last_owner() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._recompute_sold_out(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._on_stock_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public._on_recipe_change() FROM PUBLIC, anon, authenticated;
