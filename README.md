# Table ReFit

Multi-restaurant QR ordering platform for Belgian restaurants. Full spec: `docs/SPEC.md`.
The app never handles payments and never shows anything that looks like a receipt.

## Folder structure

```text
src/
  routes/                 pages (TanStack Router file routes)
    index.tsx             public home page (website pages: see "Public website" below)
    admin.tsx             platform management (Table ReFit team only)
    wachtwoord-instellen.tsx  landing page of invite / password-reset mails
    login.tsx             staff sign-in
  features/
    guest/                guest page /t/:token        (phase B)
    staff/                staff login, staff view      (api.ts + hooks.ts + components)
    kitchen/              kitchen display /kitchen     (phase C)
    dashboard/            restaurant dashboard         (phase 5)
    inventory/            stock management UI          (phase 6)
    pos/                  POS connectors               (phase 7)
    admin/                platform admin: restaurants, account status, owner invites (phase 5c)
    team/                 staff invites and roles      (phase 5c)
    home/                 public website: pages, sections, app mock-ups, contact form
  lib/                    helpers (demo flag, utils)
  components/ui/          shadcn/ui components only
  integrations/supabase/  generated backend client + types (do not edit)
drizzle/migrations/       database migrations (managed by Lovable)
docs/SPEC.md              product & technical spec
```

Each feature has an `api.ts` (all backend calls) and React Query hooks. UI components never call the database directly.

## Data model

Every table except `restaurants` has `restaurant_id`.

| Table | Purpose |
|---|---|
| restaurants | settings: ordering on/off, opening hours (jsonb per weekday, slots may cross midnight), kitchen thresholds, limits, `is_demo` (migration-only) |
| restaurant_members | user ↔ restaurant with role owner / manager / waiter / kitchen |
| tables | table number, area, unique `qr_token`, active |
| menu_categories | NL/FR/EN names, station kitchen/bar |
| menu_items | NL/FR/EN name + description, VAT-inclusive price, 14 EU allergens, available, sold_out (automatic from stock) |
| menu_item_options | e.g. cooking level, extra sauce, with price delta |
| table_sessions | one visit; auto-closed after 3 h without orders or service requests |
| orders | one round per order; `client_request_id` for idempotency; status new → in_preparation → ready → served / cancelled |
| order_items | snapshot of name, options and unit price at time of ordering |
| service_requests | call_waiter / request_bill (+ cash/card preference) |
| inventory_items, recipe_lines, stock_movements | stock per ingredient, usage per portion, audit log |
| pos_connections, pos_sync_log | POS link per restaurant and push log |

### Security model

- RLS on every table. Staff only see rows of restaurants they belong to (`is_member`, `has_role`).
- Guests have no direct table access. They only call token-checked functions:
  `get_table_context`, `get_menu`, `place_order`, `get_my_visit`, `create_service_request`.
- Status changes, stock and confirmations go through server functions
  (`set_order_status`, `confirm_session`, `close_table_session`, `reset_demo`, …).
- Public sign-up is disabled.

### Demo

Demo restaurant "Bistro Devil's breath" with tables `demo-t01` … `demo-t10`. A private manager
account `demo@tablerefit.be` exists; its password is stored as the `DEMO_MANAGER_PASSWORD` secret.
Set `VITE_ENABLE_DEMO=false` to hide demo links.

### Selling to a restaurant (phase 5c)

1. A platform admin (row in `platform_admins`) opens `/admin` → "Nieuw restaurant" → name + owner e-mail.
   The owner gets an invite mail and lands on `/wachtwoord-instellen`. New restaurants start as `trial`.
2. The owner follows the "Aan de slag" checklist in the dashboard and invites staff under "Personeel".
3. `suspended` restaurants refuse all guest calls (`RESTAURANT_SUSPENDED`) and all ordering.

Invites are sent by server functions with the service role, only after the caller's rights are checked;
the database checks them again.

## Public website

The website at tablerefit.be lives in `src/features/home` and does not touch the app screens.

| URL | Page |
| --- | --- |
| `/` | home: product, guest steps, features, POS link, audience, STEP UP Fair, questions |
| `/hoe-het-werkt` | how it works per role (guest, kitchen, floor, owner), POS link and checks, comparison |
| `/demo-aanvragen` | click-through of one table visit, pilot, demo request form |
| `/over-ons` | team, name, mission, vision, values, problem, 30% to charity |
| `/step-up-fair` | the fair on 14 December 2026 (Event JSON-LD, `public/step-up-fair.ics`) |
| `/contact` | contact form; `?onderwerp=` (demo, pilot, vraag, beurs or anders) preselects the subject |
| `/veelgestelde-vragen` | all questions (FAQPage JSON-LD) |
| `/privacy` | privacy statement |

- Facts the site repeats (e-mail, region, fair date and place, credit link) are in `src/features/home/site-config.ts`.
- The screens on the site are HTML mock-ups built from the app's own labels and the demo seed, so they stay sharp and need no photos.
- Fonts (Bricolage Grotesque, Figtree) are self-hosted in `src/assets/fonts` with their OFL licences.
- `public/sitemap.xml` lists the public pages; `public/robots.txt` keeps the app screens out of search engines.

### Contact form

The forms post to [Web3Forms](https://web3forms.com), which mails each message to the inbox its access key
was created for. Create a free key for info@tablerefit.be and set it as `VITE_WEB3FORMS_ACCESS_KEY`
(or in `WEB3FORMS_ACCESS_KEY` in `site-config.ts`). The key is public by design. Without a key the form
opens the visitor's mail app with the message filled in, and the privacy page says so.

## Inventory (phase 6)

Dashboard → **Voorraad** (`/dashboard/inventory`, code in `src/features/inventory`).

- Stock items are only changed through database functions: `save_inventory_item` (name, unit,
  warning threshold; initial stock on create), `archive_inventory_item`, `set_recipe_lines` and
  `record_stock_movement` (delivery or correction, never below 0). Every change is a row in
  `stock_movements`, so the history tab is a complete audit trail.
- Orders decrement stock in `place_order` (via `recipe_lines`); a dish is sold out automatically
  as soon as one ingredient is short. Dishes without a recipe are not stock-tracked.
- "Lage voorraad" = threshold > 0 and stock ≤ threshold; shown on the page and as a counter in the
  dashboard navigation.

## POS link (phase 7)

Dashboard → **Kassa** (`/dashboard/pos`, code in `src/features/pos`). The app never handles
payments; the POS link only makes sure orders end up in the restaurant's certified register.

How an order reaches the POS:

1. A database trigger marks every new order `pos_push_status = 'pending'` when the restaurant has
   an active, automatic connector (not `manual`).
2. While a staff or kitchen screen is open it calls the server function `processPosQueue` every
   15 s. That function (server side, service role) claims due orders with `claim_pos_orders`
   (`FOR UPDATE SKIP LOCKED`, so two screens never send the same order twice) and calls the
   connector's `pushOrder`.
3. Every attempt is written to `pos_sync_log`. Success → `sent` and the order counts as
   "ingeboekt in kassa". Failure → retried after 30 s, 1, 2 and 5 min; after 5 attempts the
   order is `failed` and the staff view shows a warning with **Opnieuw proberen**.

Files: `connector.ts` (the `PosConnector` interface), `connectors/` (one file per POS),
`runner.ts` (queue + retry, unit-tested with a fake store), `store.server.ts` (database access,
server only), `pos.functions.ts` (server functions called by the app).

### Adding a POS connector (e.g. Lightspeed)

1. Create `src/features/pos/connectors/lightspeed.ts` that exports a `PosConnector`:
   `id` (e.g. `"lightspeed"`), `label`, `description`, `automatic: true`, `parseConfig`
   (validate the settings), `pushOrder`, `syncMenu`, `syncStock`, `getTableStatus`.
   Return `{ ok: false, error: "…" }` instead of throwing; errors are shown to staff.
2. Add it to the list in `src/features/pos/connectors/index.ts`.
3. API keys are secrets: store them in Lovable Secrets and read them with `process.env` inside
   the connector. Never put them in `pos_connections.config` (owners/managers can read that).
4. Add a settings form in `components/` if the connector needs settings, and tests.
