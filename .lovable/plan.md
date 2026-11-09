# Phase 5a – Dashboard part 1 (/dashboard)

Scope: settings, tables, QR codes, image storage. No onboarding, no menu manager, no staff invites, no inventory, no POS, no statistics.

## 1. Access and layout
- /dashboard requires login with role owner or manager in at least one restaurant. Waiters go to /staff, kitchen users to /kitchen, others to /login.
- Restaurant switcher in the top bar when the user is owner/manager of more than one restaurant; the choice is remembered on the device (and always re-checked server-side).
- Sub-pages with their own routes: /dashboard (settings), /dashboard/tables, /dashboard/qr.
- Manager can edit settings and tables but cannot delete anything (no member changes exist in 5a). Owner can do everything.

## 2. Settings page
- Fields: name, logo (upload, replace, remove), ordering on/off, kitchen warning/alert minutes, max quantity per line, max lines per order, first-order confirmation on/off.
- Opening hours editor: per weekday a list of slots (from–to), add/remove slot, "gesloten" when empty. A slot whose end is earlier than its start is shown as "tot na middernacht" (matches the existing server logic).
- is_demo shown as a read-only label ("Demorestaurant").
- Save goes through one RPC that validates everything server-side.

## 3. Tables page
- List of tables: number, area, active/inactive, token status.
- Add table (number + optional area), edit number/area, deactivate/reactivate.
- Delete only for owner and only when the table has never had orders, service requests or sessions; otherwise only deactivate.
- "Nieuwe QR-code" (regenerate_table_token) behind a confirmation dialog: "De oude QR-code werkt daarna niet meer. Druk de nieuwe af."
- Deactivating a table with an open visit shows a warning first.

## 4. QR codes page
- Per table: preview, download PNG, PDF and SVG.
- "Alles downloaden": one A4 PDF (6 cards per page by default, 2×3), plus a ZIP with one PNG per table and a ZIP with one SVG per table.
- Card size adjustable on the QR page (small / medium / large; cards per A4 page follow from the size, default = 6 per page).
- SVG files are pure vector (QR as paths, text as outlined paths or plain text) so they can be used for laser engraving in the fablab.
- Each card: restaurant name, "Tafel X", the QR code, and the text "Scan om te bestellen · Scannez pour commander · Scan to order".
- URL in the QR = VITE_PUBLIC_APP_URL + /t/<token>. If VITE_PUBLIC_APP_URL is not set, the page shows an error and disables downloads (never falls back to the preview URL or window.location).
- Only active tables are included in "Alles downloaden".
- Generated fully in the browser (no server work, no files stored).

## 5. Storage
- New bucket `restaurant-media`, public read, file size limit 5 MB, images only (png, jpeg, webp).
- Paths: `<restaurant_id>/logo/<file>` and `<restaurant_id>/menu/<file>` (menu images used later in the menu manager).
- Policies on storage objects in this bucket:
  - INSERT / UPDATE: authenticated and has_role(first folder of the path, owner/manager).
  - DELETE: owner and manager (deleting/replacing an own logo is needed – see question 3).
  - SELECT: public bucket, so files are readable by URL; no listing policy for anon.
- First path segment must be a valid restaurant uuid; anything else is rejected by the policy.

## 6. Database changes (one migration)

No new tables.

**New: `update_restaurant_settings(p_restaurant_id, p_settings jsonb)`** (authenticated)
- Role owner/manager, else FORBIDDEN.
- Validates: name 1–80 chars; logo_url null or a URL inside this restaurant's folder of the bucket; opening_hours: only keys mon…sun, each a list of max 4 slots of ["HH:MM","HH:MM"], start ≠ end, no overlapping slots within a day (INVALID_HOURS); kitchen_warn_minutes 1–120, kitchen_alert_minutes > warn and ≤ 240; max_qty_per_line 1–50; max_lines_per_order 1–50; ordering_enabled and require_first_order_confirmation booleans.
- Cannot touch is_demo, slug, timezone (timezone stays Europe/Brussels for now).

**New: `get_my_dashboard_restaurants()`** (authenticated) – list of restaurants where the caller is owner/manager, with role.

**New: `create_table(p_restaurant_id, p_number, p_area)`**, **`update_table(p_table_id, p_number, p_area)`**, **`set_table_active(p_table_id, p_active)`** (owner/manager)
- Number 1–999, unique per restaurant (TABLE_NUMBER_TAKEN), area ≤ 40 chars.
- New tables get a random token (existing default).

**New: `delete_table(p_table_id)`** (owner only)
- Refuses with TABLE_HAS_HISTORY when orders, sessions or service requests exist.

**Changed policies (tightening):**
- restaurants UPDATE: removed for direct writes – settings only via the RPC (keeps validation server-side).
- tables INSERT/UPDATE/DELETE: removed for direct writes – only via the RPCs above (so a manager cannot hard-delete through the API).
- Existing SELECT policies unchanged.

**Storage:** bucket created with the storage tool, policies on storage objects in the migration.

## 7. Code layout (src/features/dashboard)
- api.ts (RPC + storage calls), hooks.ts, opening-hours.ts (pure helpers: validate, sort, detect overnight), qr.ts (build URL from VITE_PUBLIC_APP_URL, PNG/PDF/ZIP generation), texts.ts (Dutch errors).
- Components (< 200 lines): DashboardLayout, RestaurantSwitcher, SettingsForm, LogoUpload, OpeningHoursEditor, DayHoursRow, TablesList, TableFormDialog, RegenerateTokenDialog, QrCard, QrDownloads.
- Libraries to add: `qrcode` (QR images), `jspdf` (A4 PDF), `jszip` (PNG bundle).
- Tests: opening-hours validation (overlap, past-midnight), QR URL building (uses VITE_PUBLIC_APP_URL, rejects missing or placeholder values), cards-per-page for each card size, table-number rules.

## 8. Decisions (confirmed)
1. VITE_PUBLIC_APP_URL: your answer still contained the placeholder text. The app is not published yet, so there is no real address. I will add the setting and the QR page will show "Publiek adres ontbreekt" and block downloads until you give me the real address (or publish, after which I set it to the published URL).
2. Direct writes on restaurants and tables are removed; RPCs only.
3. Managers may upload, replace and remove logo and menu images; they cannot delete tables.
4. Hard delete of a never-used table: owner only.
5. Max 4 slots per day, no overlaps.
6. Table numbers stay taken after deactivation; reactivate instead.
7. PDF: 6 cards per A4 by default; card size adjustable on the QR page.
8. SVG download per table and in "Alles downloaden".
9. Card text: "Scan om te bestellen · Scannez pour commander · Scan to order".

## Technical notes
- Verification: RPC checks as owner, manager, waiter (FORBIDDEN) and anon; manager delete_table → FORBIDDEN; storage upload to another restaurant's folder rejected; regenerate token makes old /t/<token> show "ongeldige QR-code"; QR PDF/PNG contain the VITE_PUBLIC_APP_URL link; linter run.
