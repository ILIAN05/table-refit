# Phase A – Foundations (schema, RLS, roles, guest RPCs, seed)

Scope: database only plus a minimal staff login page to test the demo account. No guest page, no kitchen, no dashboard UI.

Migrations are applied through Lovable's migration tool (it manages `drizzle/migrations`). `drizzle/schema.ts` stays a blank placeholder; no Drizzle ORM in app code. The app only uses the generated Supabase client and RPC calls.

## 1. Tables

All tables: `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`, and `restaurant_id uuid not null references restaurants(id) on delete cascade` (except `restaurants` itself). Composite FKs `(restaurant_id, parent_id)` are used where possible so a child row can never point to another restaurant's parent.

Enums: `member_role` (owner, manager, waiter, kitchen), `station` (kitchen, bar), `order_status` (new, in_preparation, ready, served, cancelled), `service_request_type` (call_waiter, request_bill), `payment_preference` (cash, card), `service_request_status` (open, handled), `stock_reason` (order, cancellation, delivery, manual_correction, pos_sync), `allergen` (14 EU: gluten, crustaceans, eggs, fish, peanuts, soybeans, milk, nuts, celery, mustard, sesame, sulphites, lupin, molluscs).

| Table | Columns |
|---|---|
| restaurants | name text, slug text unique, logo_url text, ordering_enabled bool default true, opening_hours jsonb default '{}' (format: `{"mon":[["11:30","14:30"],["18:00","22:00"]],...}`), timezone text default 'Europe/Brussels', kitchen_warn_minutes int default 10, kitchen_alert_minutes int default 20, require_first_order_confirmation bool default false, max_qty_per_line int default 10, max_lines_per_order int default 20, is_demo bool default false. (No restaurant_id – the id IS the restaurant.) |
| restaurant_members | user_id uuid (no FK to auth.users, per platform rule), restaurant_id, role member_role, unique(user_id, restaurant_id) |
| tables | restaurant_id, number int, area text, qr_token text unique (default random 24-char), active bool default true, unique(restaurant_id, number) |
| menu_categories | restaurant_id, name text (NL), name_fr, name_en, station station default 'kitchen', sort_order int, active bool |
| menu_items | restaurant_id, category_id → menu_categories, name, name_fr, name_en, description, description_fr, description_en, price numeric(10,2) ≥ 0, image_url, allergens allergen[] default '{}', available bool default true, sold_out bool default false (set automatically by stock), sort_order int |
| menu_item_options | restaurant_id, menu_item_id → menu_items, group_name (+_fr/_en, e.g. "Cuisson"), name (+_fr/_en, e.g. "Saignant"), price_delta numeric(10,2) default 0, sort_order |
| table_sessions | restaurant_id, table_id → tables, opened_at, closed_at null, closed_by uuid null, confirmed bool (for first-order confirmation). Partial unique index: one open session per table |
| orders | restaurant_id, session_id → table_sessions, table_id, round_number int, client_request_id uuid, status order_status default 'new', needs_confirmation bool, cancel_reason text, placed_by uuid null (staff ordering on behalf, phase 4), in_preparation_at, ready_at, served_at, cancelled_at, pos_booked_at (for "ingeboekt in kassa"), unique(table_id, client_request_id) |
| order_items | restaurant_id, order_id → orders, menu_item_id → menu_items, name_snapshot text, quantity int 1..max, note text (max 200), options jsonb (snapshot of chosen options), unit_price numeric(10,2) (incl. option deltas, at time of order) |
| service_requests | restaurant_id, table_id, session_id null, type, payment_preference null, status default 'open', handled_at, handled_by |
| inventory_items | restaurant_id, name, unit text (st, kg, l…), current_stock numeric(12,3), low_stock_threshold numeric(12,3) |
| recipe_lines | restaurant_id, menu_item_id, inventory_item_id, quantity_per_portion numeric(12,3) > 0, unique(menu_item_id, inventory_item_id) |
| stock_movements | restaurant_id, inventory_item_id, delta numeric(12,3), reason stock_reason, order_id null, created_by null, note |
| pos_connections | restaurant_id, provider text ('manual','mock',…), config jsonb, status text (active/inactive/error), unique(restaurant_id) |
| pos_sync_log | restaurant_id, connection_id, order_id null, action text, payload jsonb, response jsonb, success bool, attempt int, error text |

Indexes on every restaurant_id and on hot paths (orders by session/status, service_requests open by restaurant).

## 2. RLS policies

RLS enabled on every table. `anon` gets **no grants** on any table. `authenticated` gets table grants, filtered by policies. Helpers (SECURITY DEFINER, fixed search_path):
- `is_member(restaurant_id)` – caller is a member.
- `has_role(restaurant_id, roles member_role[])` – caller has one of those roles.

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| restaurants | members | via RPC `create_restaurant` only (creator becomes owner) | owner, manager | none (later, owner via RPC) |
| restaurant_members | members of that restaurant | owner (manager can add waiter/kitchen) | owner | owner (cannot remove last owner – trigger) |
| tables | members | owner, manager | owner, manager | owner, manager |
| menu_categories / menu_items / menu_item_options | members | owner, manager | owner, manager; kitchen+waiter may only toggle sold_out/available (via RPC `set_item_availability`) | owner, manager |
| table_sessions | members | none directly (opened by place_order) | via RPC `close_table_session` (owner, manager, waiter) | none |
| orders | members | none directly (place_order / staff RPC phase 4) | via RPC `set_order_status` (all roles; kitchen only kitchen transitions) | none |
| order_items | members | none directly | none | none |
| service_requests | members | none directly | owner, manager, waiter (status → handled) | none |
| inventory_items, recipe_lines | members | owner, manager | owner, manager | owner, manager |
| stock_movements | members | none directly (RPCs/triggers only) | none | none |
| pos_connections | owner, manager | owner | owner | owner |
| pos_sync_log | owner, manager | none (server only) | none | none |

Status changes and stock go through RPCs so the rules can't be bypassed from the browser.

## 3. Postgres functions

All `SECURITY DEFINER`, `set search_path = public`, granted EXECUTE only to the roles listed; `revoke from public` first.

**Guest (granted to anon + authenticated)** – each starts with a shared `_resolve_token(token)` that returns the table + restaurant or raises `invalid_token` if missing/inactive.
- `get_table_context(p_token)` → restaurant name, logo, table number/area, ordering_enabled, is_open_now, accepting_orders flag + reason (paused / closed / ok).
- `get_menu(p_token)` → active categories and items with translations, price, allergens, options, `orderable` (available and not sold out). No stock numbers, no internal fields.
- `place_order(p_token, p_items jsonb, p_client_request_id uuid)` → checks in order: token valid; ordering_enabled; within opening hours (restaurant timezone); idempotency (same client_request_id → return existing order); rate limit max 5 orders per table / 10 min; 1..max_lines lines; each quantity 1..max_qty; note ≤ 200 chars; items belong to this restaurant and are orderable; options belong to the item; stock sufficient for all recipe lines (lock rows `FOR UPDATE`) else reject naming the item. Then: open session if none, compute round number, insert order + items with server-side prices, decrement stock + write stock_movements, mark items sold_out at 0. If `require_first_order_confirmation` and session not confirmed → order flagged `needs_confirmation`. Returns order id, round, status.
- `get_my_visit(p_token)` → current open session's rounds with items, statuses, totals. Labelled data only, no receipt fields.
- `create_service_request(p_token, p_type, p_payment_preference)` → token valid; payment_preference only allowed for request_bill; same type for this table max once per 2 min (returns friendly cooldown error); attaches to open session if any.

**Staff (authenticated, checked with has_role inside)**
- `create_restaurant(name)` → creates restaurant + owner membership.
- `set_order_status(order_id, new_status, cancel_reason)` → allowed transitions only (new→in_preparation→ready→served, one-step undo, cancel requires reason); sets timestamps; cancel restores stock.
- `set_item_availability(menu_item_id, available)`.
- `set_ordering_enabled(restaurant_id, enabled)` (kitchen "pause all").
- `confirm_session(session_id)`, `close_table_session(session_id)`, `handle_service_request(id)`.
- `regenerate_table_token(table_id)` (owner, manager).
- `record_stock_movement(inventory_item_id, delta, reason, note)` (owner, manager) – updates stock and sold_out.

Triggers: `updated_at`, protect last owner, sold_out recompute when stock changes.

## 4. Seed data and demo login

- Seed inserted inside a migration (fixed UUIDs so it is idempotent): restaurant "Bistro Devil's breath" (is_demo = true, open hours wide enough to test), ~15 items (stoofvlees, steak frites, vol-au-vent, balletjes in tomatensaus, américain, carbonnade, boulettes liégeoises, ribbetjes, Duvel, Westmalle, Jupiler, Spa, cola, koffie, dame blanche…) with NL/FR/EN and allergens, 2 categories per station, options for steak cooking level, 10 tables `demo-t01`…`demo-t10`, inventory items with recipe lines for a few dishes (one with low stock to test sold-out).
- Demo login: one auth user `demo@tablerefit.be` with manager membership on the demo restaurant. Auth users can't be created in a migration, so I create it once via the admin API and add the membership row; the password is stored as a secret, not in code.
- Minimal `/login` page (email + password) in `src/features/staff` so you can verify RLS as that user. Google login not added unless you want it.
- `VITE_ENABLE_DEMO` only affects UI links (phase C); data stays in the DB.

## 5. Decisions (confirmed)

1. **Opening hours**: `is_demo` restaurants skip the hours check; `ordering_enabled` still applies. `is_demo` is not editable by owners/managers (trigger blocks changes from any non-migration role). Slots crossing midnight (e.g. 18:00–01:00) work: a slot whose end ≤ start is treated as running into the next day, and the previous day's late slot is also checked after midnight, in the restaurant timezone.
2. **Demo login**: role manager, password stored as a private secret, never shown in the app.
3. **Sessions**: a session counts as closed after 3 hours without new orders or service requests (`last_activity_at` column on table_sessions, updated by place_order / create_service_request). `get_my_visit` and `place_order` treat such a session as closed (closing it and opening a new one on the next order). New RPC `reset_demo(restaurant_id)` for owner/manager, only on `is_demo` restaurants: closes all sessions, closes open service requests, restores demo stock to seed values (logged as `manual_correction`).
4. **First-order confirmation** (default off): stock decremented immediately; order hidden from kitchen until a waiter confirms (`confirm_session`); rejecting = cancel with reason via `set_order_status`, which restores stock.
5. **Sign-up**: open sign-up disabled; the login page has sign-in only.
6. **Prices**: VAT-inclusive only, no VAT breakdown.
7. **Rate limit**: applies to guest orders only (`placed_by is null`).

## 6. Also in phase A

- **Home page**: when `VITE_ENABLE_DEMO` is not `'false'`, shows links to `/t/demo-t01` … `/t/demo-t10` (they 404 until phase B).
- **README**: sections "Folder structure" and "Data model" (tables, relations, security model summary).

## Technical notes

- Migration order: enums → tables + grants → RLS → helper functions → policies → RPCs → triggers → seed.
- Types regenerate automatically; no app feature code beyond the login page.
- Verification after build: run the database linter, call each guest RPC with a valid/invalid token, and confirm `anon` gets permission errors on direct table selects.
