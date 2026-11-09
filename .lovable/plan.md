# Phase 4 – Staff view /staff (waiters)

Scope: only /staff, plus the database changes it needs. No dashboard, inventory UI or POS connectors.

## 1. Access
- /staff requires login. Roles waiter, manager, owner see the view. Kitchen users go to /kitchen. Not logged in or no membership → /login.
- Role check reads the user's own membership row (RLS); all actions are re-checked server-side in the RPCs.

## 2. Floor overview (phone and tablet)
- Grid of table cards (1 column on phone, 2–3 on tablet), large touch targets, bordeaux theme.
- Each card: table number, area, time since visit started, status badges (a table can have several):
  - Ober geroepen
  - Rekening gevraagd (+ cash / kaart)
  - Klaar om te serveren (count of ready orders)
  - Wacht op bevestiging
  - Nog in te boeken in kassa (orange warning when an order is older than 10 min and not booked)
  - Bezet (open visit, nothing pending) / Vrij (no open visit)
- Sorting (highest group wins, then oldest first within a group):
  1. open requests (oldest request first)
  2. ready orders (oldest ready_at)
  3. orders waiting for confirmation
  4. orders not booked in the POS
  5. occupied
  6. free (by table number)
- Sort and status are computed in a pure helper (`floor-logic.ts`) with unit tests.

## 3. Realtime and alerts
- Subscribe to postgres_changes on orders, service_requests, table_sessions (RLS-protected, filtered by restaurant_id); each event refetches the floor data.
- Publication: orders already in it; add service_requests and table_sessions.
- Sound + short vibration when a new service request arrives or an order becomes ready. Reuse the kitchen SoundBanner and sound/vibration logic (moved to a shared helper so both views use it, no behaviour change for the kitchen).

## 4. Table detail (sheet)
- Header: table number, visit start, open requests with "Afgehandeld" button (handle_service_request).
- All rounds of the open visit: items, quantity, options, notes, status, placed by guest or staff.
- Per order actions:
  - "Geserveerd" when ready (set_order_status → served)
  - "Bevestigen" (confirm_session) / "Weigeren" (cancel dialog with required reason, set_order_status → cancelled)
  - "Ingeboekt in kassa" (mark_pos_booked); shows booked time afterwards
- "Bestellen voor gast": menu picker (reuse guest menu data shape, Dutch only) with quantity, options and note → staff_place_order.
- "Tafel afsluiten": confirmation dialog; extra warning listing orders not served or not booked in the POS → close_table_session.
- Overview shows the total labelled as not a receipt; no pay button, nothing that looks like a bill.

## 5. Database changes (one migration)

**New: `get_staff_floor(p_restaurant_id)`** (authenticated)
- Check: caller has role waiter/manager/owner in that restaurant, else FORBIDDEN.
- Returns all active tables with: open session (ignoring sessions inactive > 3 h, same rule as guests), open requests, and per-order summary (status, needs_confirmation, ready_at, created_at, pos_booked_at). One call instead of many table reads from the browser.

**New: `get_staff_table_detail(p_table_id)`** (authenticated)
- Check: role waiter/manager/owner in the table's restaurant.
- Returns open session, rounds with items/options/notes/status/placed_by, open requests.

**New: `mark_pos_booked(p_order_id)`** (authenticated)
- Order exists; caller role waiter/manager/owner in its restaurant, else FORBIDDEN.
- Order not cancelled (INVALID_TRANSITION); not already booked (idempotent: returns without change).
- Sets pos_booked_at = now().

**New: `unmark_pos_booked(p_order_id)`** (authenticated)
- Order exists and is booked (else NOT_BOOKED); caller role waiter/manager/owner, else FORBIDDEN.
- Waiter: only within 5 minutes after pos_booked_at (else UNDO_EXPIRED). Manager/owner: anytime.
- Sets pos_booked_at = null, so the "Nog in te boeken" warning returns.

**New: `staff_place_order(p_table_id, p_items, p_client_request_id)`** (authenticated)
- Caller role waiter/manager/owner in the table's restaurant; table active; ordering_enabled (ORDERING_PAUSED).
- Order gets needs_confirmation = false and the session is set confirmed = true.
- Shares the same order logic as place_order: refactor the body into an internal `_place_order_core(table, items, client_request_id, placed_by, is_staff)` that both RPCs call, so validation and stock logic exist once. `_place_order_core` is not callable from the app: REVOKE EXECUTE FROM PUBLIC, anon, authenticated; only place_order and staff_place_order (SECURITY DEFINER) call it.
- Same checks as place_order: idempotency, 1..max lines, quantity 1..max, note ≤ 200, items/options belong to restaurant and are orderable, stock locked and sufficient (whole order rejected naming the item), stock decrement + stock_movements, sold-out recompute, session opened if none, round number.
- Skipped for staff: guest rate limit (already only counts placed_by is null), opening-hours check.
- Sets placed_by = auth.uid().
- place_order keeps its exact current behaviour and error codes.

**Changed: `create_service_request`**
- After token check: if restaurant is not is_demo and not open now (restaurant timezone, midnight slots handled by `_is_open_at`) → RESTAURANT_CLOSED. Guest page already shows a Dutch/FR/EN message for this code (will verify, add text if missing).

**Changed: `close_table_session(p_session_id, p_confirm_unbooked boolean default false)`**
- Role waiter/manager/owner.
- If the session has non-cancelled orders with pos_booked_at null and p_confirm_unbooked is false → UNBOOKED_ORDERS.
- Closes the session and marks all open service requests of that table as handled (handled_by = caller).
- Old one-argument signature is dropped and replaced, so there is a single function.

**Changed (role tightening): `confirm_session`, `handle_service_request`** – verify they allow only waiter/manager/owner (not kitchen); adjust if needed.

**Publication:** `ALTER PUBLICATION supabase_realtime ADD TABLE public.service_requests, public.table_sessions;`

No new tables, no anon grants, no new policies for anon.

## 6. Code layout (src/features/staff)
- api.ts (RPC calls only), hooks.ts (React Query + realtime subscription in useEffect with cleanup), floor-logic.ts, texts.ts (Dutch error codes).
- Components (< 200 lines each): StaffPage, FloorGrid, TableCard, TableDetailSheet, RoundCard, RequestList, StaffOrderSheet, CloseTableDialog, RejectDialog.
- Route: src/routes/staff.tsx with its own head() title/description.
- Tests: floor-logic sorting and status, 10-minute POS warning.

## 7. Decisions (confirmed)
1. staff_place_order is blocked when ordering is paused (ORDERING_PAUSED).
2. Staff orders never need confirmation and mark the session as confirmed.
3. "Ingeboekt in kassa" has an undo button (see unmark_pos_booked). After undo the order gets its warning back.
4. Closing a table: unserved orders = warning only. Unbooked orders are listed and the close button stays disabled until the checkbox "Ik bevestig dat alles in de kassa is ingeboekt" is ticked.
5. Cancelled orders are excluded from the POS warning.
6. After login: waiter/manager/owner → /staff, kitchen → /kitchen.

## Technical notes
- Regression after the refactor: re-run the phase A guest checks (idempotency, stock rejection and restore, rate limit 5 per 10 min, waiter-call cooldown) to prove place_order behaves exactly as before; confirm anon/authenticated get a permission error calling _place_order_core.
- Also test: unmark within/after 5 minutes as waiter and as manager; close_table_session with unbooked orders with and without confirmation; open requests handled after close.
- Verification: call each new RPC as the demo manager and as a kitchen user (FORBIDDEN), try staff_place_order outside hours on a non-demo restaurant, check create_service_request returns RESTAURANT_CLOSED, check anon still cannot read tables, run linter, and a tablet/phone browser pass of /staff.
