# Table ReFit

Multi-restaurant QR ordering platform for Belgian restaurants. Full spec: `docs/SPEC.md`.
The app never handles payments and never shows anything that looks like a receipt.

## Folder structure

```text
src/
  routes/                 pages (TanStack Router file routes)
    index.tsx             home page (+ demo table links unless VITE_ENABLE_DEMO=false)
    login.tsx             staff sign-in
  features/
    guest/                guest page /t/:token        (phase B)
    staff/                staff login, staff view      (api.ts + hooks.ts + components)
    kitchen/              kitchen display /kitchen     (phase C)
    dashboard/            restaurant dashboard         (phase 5)
    inventory/            stock management UI          (phase 6)
    pos/                  POS connectors               (phase 7)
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
