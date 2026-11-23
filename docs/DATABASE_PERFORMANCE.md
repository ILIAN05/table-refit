# Database performance and running-credit review

## Baseline — 23 November 2026

Skill used: database-optimization.

Project-scoped recorded usage: 10 November 2026 00:00 UTC through 23 November 2026 09:19:41 UTC (partial current day). Amounts below are **requested credits**, not cash paid or reconciled deductions. Recording can lag activity.

| Runtime item | Recorded quantity | Requested credits |
| --- | ---: | ---: |
| Pico database compute | 7.85 instance-hours | 0.607741 |
| Hosted worker days | 53 worker-days | 0.530000 |
| Worker requests | 774 requests | 0.001161 |
| Network transfer | 0.005024058 GB | 0.002261 |
| Cached transfer | 0.00000118 GB | 0.000000177 |
| Realtime | 57 messages | 0.000713 |

Runtime total: **1.141875 requested credits**. Building is separate: 29 requested credits in the returned recording window. No database/file-storage usage item was returned; its billed quantity is unknown, not assumed zero.

Current quoted compute rate: 0.0774192 credits per active instance-hour for Pico, before allowances. Worker days are a time-based hosting charge; reducing request counts does not automatically remove worker-day charges.

## Measurements

- Database and connection pool healthy: memory 39%, connections 24/60, pool clients 1/200; no recent resource exhaustion. Data disk 77% used; this is separate from compute/memory.
- Application tables and indexes occupy approximately 1.02 MiB; whole database size approximately 13.72 MiB. These are relation/database sizes, not allocated or billable disk quantities. No data retention/deletion justified.
- Query statistics accumulated since 9 November 2026 08:23 UTC, a different window from credit recording. Biggest relevant RPC work: `claim_pos_orders` 138 calls / 12,101.8 ms total / 87.7 ms mean; `get_staff_floor` 28 calls / 9,201.5 ms total / 328.6 ms mean. Guest polling also contributes; its required timing remains unchanged.
- The sole existing POS connection was manual and no pending automatic orders existed, yet both staff and kitchen invoked the processor every 15 seconds.
- Existing indexes already cover token lookup, membership lookup, table numbering, order/session lookup, guest cooldown/rate-limit lookup, recipe joins, and POS queue lookup.
- Representative kitchen query plan scanned only 11 order rows and sorted in memory (25 KiB); token/restaurant lookups used existing indexes. No measured index gap warranted more indexes and their write/storage overhead.
- No managed HTTP schedules were returned. Raw cron metadata inspection was blocked, so SQL-only job inventory/history remains unverified. No application functions or checked migrations used `pg_notify`/`NOTIFY`.
- Security advisor flags for token-validated guest functions and the locked platform-admin table are intentional; no access rules were loosened.

## Applied improvements

1. **Do not run the automatic POS processor when no pending orders exist.** A bounded, RLS-scoped `orders` read returns at most one ID. Realtime wakes processing; the existing 15-second fallback still discovers missed work. Pending retries preserve their existing timing and server-side claim leases. Hidden/offline screens do not process; concurrent calls on the same mounted runner are prevented. No connection configuration or secrets are exposed to waiters/kitchen users.
2. **Skip unchanged sold-out writes.** Migration `0017_avoid_unchanged_availability_writes.sql` calculates the state once and updates a menu row only when `sold_out` changes. This avoids unnecessary timestamps, row versions, realtime notifications, and downstream menu refreshes. Stock thresholds and recipe behavior remain identical; the function remains internal.

No order-core rebuild, permission change, new index, instance resize, pause, retention policy, UI redesign, or polling-frequency reduction was made.

## Before/after verification

| Same workload | Before | After |
| --- | ---: | ---: |
| Signed-in idle kitchen, 33 seconds, server-function calls | 4 | 0 |
| Bounded pending-order reads in that after run | — | 3 |
| Ten recalculations of unchanged item availability, physical menu row rewrites | 10 | 0 |

The idle before run counted all server-function calls, including a providers lookup; source confirms the periodic queue calls, and database statistics independently confirm historical claims. Server-side outgoing requests are not visible in the browser, so browser claim count alone is not a database-claim measurement.

- All **107 tests in 18 files** passed, including empty queue, realtime wake/drain, overlapping-call prevention, and 15-second retries.
- SQL regression `src/test/database-performance.test.sql` passed through a privileged rollback-only data-tool session: unchanged writes, in-stock movements, sold-out boundaries, restocking, recipe removal, and revoked internal execution.
- Live database definition verified after migration. Build telemetry reported OK.
- End-to-end: signed in as the existing demo manager, created an isolated temporary restaurant, placed a guest order through the real guest page, processed it through mock POS, and reloaded staff detail. UI displayed `Ingeboekt om … · ongedaan maken`; database recorded `sent`, one attempt, successful log, and booking timestamp. Temporary fixture was removed afterward.
- Repeated representative kitchen query still used the same plan. Timing varied from 15.36 ms to 4.04 ms without changing that query/index: this is runtime variance, **not** an attributed optimization gain.

## What to test and monitor

- Manual POS: leave staff/kitchen open; orders and manual bookings should still work, without periodic automatic processor calls.
- Automatic POS: place an order, confirm booking; simulate failure and confirm retries; restore connectivity and confirm recovery.
- Inventory: reduce stock while sufficient (no unnecessary menu refresh), cross the portion threshold (sold out), restock (available again).
- Existing guest 5/10-second and staff/kitchen 30-second refresh guarantees are unchanged.

Actual credit savings remain **unmeasured**. Faster SQL alone does not lower compute's hourly rate; fewer billed active hours would need a later comparable usage window. The existing Pico rate is already the smallest quoted tier, so no downsize was proposed. Compare active hours, worker requests, and realtime counts after publishing in **Settings → Plans & credit usage → Usage details**, allowing for delayed recording. The database migration is already live; the browser scheduling change needs publishing to reach the public app.