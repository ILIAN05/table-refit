# Phase 5b – Menu manager in /dashboard

## What the owner/manager gets
A new dashboard page **Menu** (`/dashboard/menu`):
- **Categories list** (left on tablet, stacked on phone): drag handle, NL name, station badge (Keuken/Bar), active switch, warning icon when FR or EN name is missing. Buttons: "Categorie toevoegen", edit.
- **Items per category**: drag handle, image thumbnail, NL name, price, allergen icons, "Beschikbaar" switch, "Uitverkocht" badge (read-only, comes from stock), warning icon when any FR/EN text is missing. Drag-and-drop only within the category; moving to another category via the edit form.
- **Item form** (sheet): tabs NL / FR / EN for name + description (warning dot on a tab with missing text), price (EUR, VAT incl.), category, image upload/replace/remove, 14 EU allergens as checkboxes, available switch, and the note: "Het restaurant is zelf verantwoordelijk voor correcte allergeneninformatie."
- **Options editor** inside the item form: groups (e.g. "Cuisson") with NL/FR/EN group name; per option NL/FR/EN name and price delta (may be 0 or negative, e.g. -1,00); drag order inside a group.
- **Archive instead of delete**: items/options that appear in any order get "Archiveren" (hidden for guests, shown in a collapsed "Gearchiveerd" list with "Terugzetten"). Never-ordered items/options can be deleted for real. Categories: delete only when empty, otherwise set inactive.
- **Preview button** "Bekijk als gast": opens `/t/<token>` of table 1 of the current restaurant (lowest active table number if 1 doesn't exist) in a new tab; disabled with explanation when there is no active table.

Past orders never change: order_items already keep name_snapshot, unit_price and option snapshots, so editing prices/names only affects new orders.

## Server side (new migration)
Columns:
- `menu_items.archived_at timestamptz null`, `menu_item_options.archived_at timestamptz null`.

Guest/ordering changes (inside existing functions, behaviour otherwise identical):
- `get_menu`: skip archived items and archived options.
- `_place_order_core`: reject archived items/options with existing error `ITEM_UNAVAILABLE` (shared by guest and staff ordering).
- Kitchen sold-out panel and staff order sheet: hide archived items.

Remove direct writes on `menu_categories`, `menu_items`, `menu_item_options` (drop insert/update/delete policies and grants; members keep read). All changes via validated RPCs, owner/manager only, `restaurant_id` taken from the row, never from the client:

| RPC | Checks |
|---|---|
| `save_category(p_restaurant_id, p_id null, p_data)` | role; NL name 1–60 chars, FR/EN ≤60; station kitchen/bar; new → sort_order at end |
| `reorder_categories(p_restaurant_id, p_ids uuid[])` | role; ids are exactly all categories of that restaurant |
| `delete_category(p_id)` | owner only; no items (incl. archived) → else `CATEGORY_NOT_EMPTY` |
| `save_menu_item(p_id null, p_data)` | role on category's restaurant; name 1–80, description ≤500; price 0–999.99, 2 decimals; allergens subset of enum; image_url must be inside `restaurant-media/<restaurant_id>/` or null; category same restaurant |
| `reorder_menu_items(p_category_id, p_ids uuid[])` | role; ids = all non-archived items of that category |
| `save_item_options(p_menu_item_id, p_options jsonb)` | role; replaces the full option list: max 10 groups, 20 options per group, names 1–40, delta -100..100; existing options that were ordered are never deleted – removed ones get archived instead; others deleted |
| `archive_menu_item(p_id, p_archived bool)` | role; archiving also sets not visible for guests; restore keeps old position |
| `delete_menu_item(p_id)` | owner only; only when never in order_items → else `ITEM_HAS_ORDERS`; removes its recipe_lines and options |

"Ordered" check for options: search `order_items.options` json for the option id.
Images: path `<restaurant_id>/menu/<uuid>.<ext>`, PNG/JPG/WEBP ≤5 MB (same rules as logo).

## Frontend (src/features/dashboard)
- `menu-api.ts` + `menu-hooks.ts` (React Query, optimistic reorder, rollback on error).
- `menu-logic.ts`: missing-translation check, price parsing ("12,50"), option-list diffing — with unit tests.
- Components (<200 lines each): `MenuPage`, `CategoryList`, `CategoryFormDialog`, `ItemList`, `ItemRow`, `ItemFormSheet`, `TranslationTabs`, `AllergenChecklist`, `OptionsEditor`, `ImageUpload`, `ArchivedItems`, `GuestPreviewButton`.
- Drag-and-drop with `@dnd-kit` (touch + keyboard support); up/down buttons as fallback.
- New error texts in `texts.ts`, nav link "Menu" in the dashboard layout.

## Tests after building
- DB test run (undone afterwards): waiter refused; direct writes blocked; validation errors; archived item not in get_menu and refused by place_order and staff_place_order; old order_items unchanged after price edit; delete blocked for ordered items/options; reorder with wrong ids refused.
- Re-run phase A guest checks (idempotency, stock, rate limit).
- Browser check as demo manager: add/edit/reorder/archive, preview button.

## Decisions
1. **Images**: create bucket `restaurant-media` if missing, exactly as 5a: public read, 5 MB, png/jpeg/webp, per-restaurant folder policies (existing upload/update/delete policies stay). Image upload enabled for logos and menu items.
2. **Rights**: real delete (never-ordered items/options, empty categories) is owner-only; managers may archive and restore.
3. **Available vs archived**: "Beschikbaar" off = greyed out for guests (temporary); archived = fully hidden.
4. **Preview**: demo restaurant opens `demo-t01`; own restaurants open table 1, or the lowest active table.
5. **save_item_options** matches by id: existing options are updated in place (id kept); new ones inserted; only options truly removed are archived (if ordered) or deleted.
6. **_place_order_core**: reject a line when item price + chosen option deltas < 0 with `INVALID_OPTION` (applies to guest and staff ordering). DB test covers it.
