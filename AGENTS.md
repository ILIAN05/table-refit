Table ReFit – permanent rules. The full spec is in docs/SPEC.md; read it before every task.

1. Only build what the current message asks for. Never start other phases on your own.
2. NO payments in the app: no pay button, nothing that looks like a bill, receipt or invoice.
   The order overview is labelled "Overzicht van je bestelling – dit is geen kasticket".
3. RLS on every table; every row has restaurant_id. Staff only see their own restaurant.
4. Guests (anon) NEVER access tables directly. Guests only call SECURITY DEFINER RPC functions
   that validate the qr_token. Never add policies that let anon read or write tables.
5. Every trusted rule (orders, stock, status, rate limits, token checks) runs server-side.
6. Keep src/integrations/supabase as Lovable created it. Feature code goes in src/features/<feature>
   with api.ts + React Query hooks. No database calls inside UI components.
7. Components under 200 lines. TypeScript strict, clear names.
8. UI text in Dutch by default; guest page also French and English.
9. Design: minimal black-and-white (white/#f7f7f7 backgrounds, near-black text and pill buttons, Inter),
   generous whitespace, large bold headings, rounded cards, large touch targets. The only colour on the
   guest page is the restaurant's own brand_color; amber/red only for kitchen timers and warnings.
10. After each task: list what you changed and what I should test. If something in my request
    conflicts with these rules or the spec, ask me before building.
<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Guest and staff ordering share one internal order function (not executable by anon/authenticated); add order rules there so both paths stay identical.
- Restaurants, tables and menu tables (categories/items/options) have no direct write grants; all changes go through validated RPCs.
- Menu items/options are archived (archived_at), never hard-deleted once ordered; every guest/ordering read must filter archived_at IS NULL.
- QR URLs come only from VITE_PUBLIC_APP_URL (never window.location) so printed codes never point at a preview.
- Inventory and recipe writes use validated owner/manager RPCs, not direct table writes, so stock and restaurant boundaries remain server-enforced.

- Menu item and option edits use one atomic RPC; delete replaced media only after saving succeeds, to avoid partial saves and broken images.
- Shared device sound uses a per-screen scope so kitchen and staff mute preferences stay independent.
- POS connection writes use the validated RPC; order queue claims are service-role-only with locked leases to prevent duplicate processing.
- Use a bounded RLS-scoped pending-order read to schedule POS processing and share in-flight guards per query client/restaurant; empty queues and duplicate mounted runners must not create redundant claims, while server authorization and locked leases remain authoritative.
