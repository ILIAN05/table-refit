# Table ReFit – Product & Technical Spec

Multi-restaurant QR ordering platform for Belgian restaurants.

## 1. Concept
Every table has a salt-and-pepper holder with a QR code. Scanning it opens a mobile web page
(no app, no login) for that table where the guest can: view the menu, place orders (multiple
rounds per visit), call a waiter, ask for the bill.

NO PAYMENTS IN THE APP. Belgian restaurants must register every sale in their certified cash
register (GKS / "witte kassa") and hand out the official receipt from that register. The app
never handles payment, never shows a "pay" button, and never generates or prints anything that
looks like a bill, receipt or invoice. "Rekening vragen" only notifies staff. The in-app order
overview is labelled "Overzicht van je bestelling – dit is geen kasticket".

One shared platform: each restaurant manages its own menu, tables, stock and staff in its own
dashboard. The Table ReFit team does not manage restaurant content.

## 2. Tech stack & conventions
- React + TypeScript + Vite + Tailwind + shadcn/ui; Supabase (Postgres, Auth, Realtime, Edge
  Functions). No second ORM or migration tool. All schema changes as Supabase migrations.
- Keep Lovable's default Supabase integration folder (src/integrations/supabase) for the client
  and generated types. Do not move or duplicate them.
- Feature folders: src/features/guest, staff, kitchen, dashboard, inventory, pos.
  src/lib = helpers. src/components/ui = shadcn only.
- No database calls inside UI components. Each feature has api.ts + React Query hooks.
- Every trusted rule (placing orders, stock, status changes, rate limits, token checks) runs
  server-side in Postgres functions (RPC) or Edge Functions, never only in the browser.
- Components < 200 lines, clear names. README documents folder structure, data model and how to
  add a POS connector.
- UI default language Dutch (NL); guest page also FR and EN.

## 3. Security model
- RLS enabled on EVERY table. Every row has restaurant_id.
- Staff: authenticated users; access only to rows of restaurants they are a member of, via
  helper functions is_member(restaurant_id) and has_role(restaurant_id, roles[]).
- Guests: anonymous. The anon role has NO direct SELECT/INSERT/UPDATE/DELETE on any table.
  Guests only use SECURITY DEFINER functions that take the table's qr_token, validate it
  (table exists and active) and only return/modify data of that table and its open session:
  get_table_context(token), get_menu(token), place_order(token, items, client_request_id),
  get_my_visit(token), create_service_request(token, type, payment_preference).
  These functions set search_path explicitly and return only the fields the guest needs.
- Token misuse (a photo of the QR still works from home): orders are only accepted when the
  table is active, the restaurant has ordering enabled and is within opening hours. Optional
  per restaurant: the first order of a new visit must be confirmed by a waiter.
- Rate limits server-side: max quantity per line (default 10), max lines per order (default
  20), max 5 orders per table per 10 minutes, service requests: same type max once per 2 min.
- place_order is idempotent via client_request_id (double taps never create two orders).

## 4. Realtime
- Staff and kitchen: Supabase Realtime postgres_changes (protected by RLS).
- Guests (MVP): poll get_my_visit and get_menu every 5–10 seconds while the page is visible.

## 5. Data model
- restaurants (name, logo_url, ordering_enabled, opening_hours jsonb, kitchen_warn_minutes
  default 10, kitchen_alert_minutes default 20, require_first_order_confirmation bool,
  is_demo bool)
- restaurant_members (user_id, restaurant_id, role: owner | manager | waiter | kitchen)
- tables (restaurant_id, number, area, qr_token unique random, active)
- menu_categories (name + translations NL/FR/EN, station: kitchen | bar, sort_order)
- menu_items (category, name, description, translations NL/FR/EN, price, image_url,
  allergens = the 14 EU allergens, available, sort_order); optional menu_item_options
  (e.g. cooking level, extra sauce, with price delta)
- table_sessions (one visit: opened by the first order, closed by staff after the guest paid at
  the POS; the next scan starts a new visit)
- orders (round within a session; client_request_id; status: new → in_preparation → ready →
  served, or cancelled with cancel_reason; status timestamps for statistics)
- order_items (menu_item, quantity, note, options, unit_price at time of ordering)
- service_requests (type: call_waiter | request_bill, payment_preference cash | card | null,
  status open | handled)
- inventory_items (name, unit, current_stock, low_stock_threshold)
- recipe_lines (menu_item → inventory_item, quantity per portion)
- stock_movements (reason: order | cancellation | delivery | manual_correction | pos_sync)
- pos_connections (provider, config, status); pos_sync_log

## 6. Inventory rules
- place_order decrements stock in the same transaction (via recipe_lines). Insufficient stock
  → whole order rejected with a clear message naming the item.
- Cancelling an order restores stock. At 0 stock the item becomes sold out automatically.
- Items without recipe_lines are not stock-tracked.

## 7. Screens
Guest page /t/:token (mobile-first): restaurant name/logo, table number, NL/FR/EN switch; menu
by category, search, allergen filter (hide items with selected allergens); sold-out items greyed
out and not orderable; cart in localStorage per token, note per item, confirmation step, live
status (ontvangen / in bereiding / klaar); "Mijn overzicht" with all rounds of this visit and the
total, labelled as not a receipt; large buttons "Ober roepen" and "Rekening vragen" with
confirmation and cooldown; clear messages when ordering is paused, the restaurant is closed or the
token is invalid.

Staff /staff (phase 2): live floor overview sorted by urgency, sound/vibration, handle requests,
mark served, order on behalf of a guest, "ingeboekt in kassa", "Tafel afsluiten".

Kitchen /kitchen (tablet): realtime tickets (table, items, notes, timer orange/red after the
restaurant's thresholds); new → in preparation → ready, undo, cancel with reason; pause all
ordering; toggle items sold out; station filter kitchen/bar; screen wake lock, fullscreen,
warning when sound is off.

Dashboard /dashboard (phase 3): onboarding, tables, printable QR codes (PDF/PNG with table
number), regenerate token, menu manager with drag-and-drop, staff invites and roles, inventory,
POS connection, opening hours, ordering on/off, kitchen thresholds, simple statistics.

## 8. POS integration (phase 5)
PosConnector interface in Edge Functions: pushOrder(order), syncMenu(), syncStock(),
getTableStatus(). Connectors: "manual" (waiter enters the order in the POS and marks "ingeboekt
 in kassa") and "mock" (logs payloads, simulates success/failure). A real connector (e.g.
Lightspeed) must be addable as one new file. Log every push in pos_sync_log, retry on failure,
warn in the staff view when an order did not reach the POS.

## 9. Design
Minimal and professional, black and white: white and light-grey backgrounds, near-black text,
black pill buttons, Inter, large bold headings, rounded cards, large touch targets, good contrast.
The guest page uses the restaurant's own brand colour as its only accent. Guest page fast and
simple; staff and kitchen readable at a glance (amber/red only for kitchen timers and warnings).

## 10. Demo data
Demo restaurant "Bistro Devil's breath" (is_demo = true): ~15 Belgian meat dishes and drinks
with allergens and NL/FR/EN translations, 10 tables with readable tokens demo-t01 … demo-t10,
some stock. /demo shows the guest phone and kitchen tablet side by side. Demo data is clearly
separated and can be switched off (VITE_ENABLE_DEMO=false hides /demo and demo links).

## 11. Phases
1. Foundations: schema + RLS + auth/roles + seed  (prompt A)
2. Guest page  (prompt B)
3. Kitchen display + /demo  (prompt C)
4. Staff view
5. Dashboard
6. Inventory UI
7. POS connectors
Only build the phase that is asked for in the current message.
