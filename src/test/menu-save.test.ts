import { beforeEach, describe, expect, it, vi } from "vitest";
import { saveMenuItem, saveMenuItemWithMediaCleanup } from "@/features/dashboard/menu-api";
import type { ItemDraft, MenuOption } from "@/features/dashboard/menu-types";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), remove: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock("@/features/dashboard/api", () => ({ MAX_IMAGE_BYTES: 5242880, MEDIA_BUCKET: "restaurant-media", removeMedia: mocks.remove }));
const draft: ItemDraft = {
  category_id: "category", name: "Frieten", name_fr: "", name_en: "", description: "",
  description_fr: "", description_en: "", price: 4, image_url: "new-photo", allergens: [], available: true,
};
const options: MenuOption[] = [{ id: "existing-option", group_name: "Portie", group_name_fr: null,
  group_name_en: null, name: "Klein", name_fr: null, name_en: null, price_delta: -1 }];

beforeEach(() => { vi.clearAllMocks(); mocks.rpc.mockResolvedValue({ error: null }); mocks.remove.mockResolvedValue(undefined); });
describe("atomic menu save", () => {
  it("sends the item and options in exactly one RPC preserving option ids", async () => {
    await saveMenuItem(null, draft, options);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("save_menu_item", { p_id: null, p_data: { ...draft, options } });
  });
  it("removes a replaced image after successful save", async () => {
    await saveMenuItemWithMediaCleanup("dish", draft, options, "old-photo");
    expect(mocks.remove).toHaveBeenCalledWith("old-photo");
    const savedAt = mocks.rpc.mock.invocationCallOrder[0];
    const removedAt = mocks.remove.mock.invocationCallOrder[0];
    if (savedAt === undefined || removedAt === undefined) throw new Error("Missing save or removal");
    expect(savedAt).toBeLessThan(removedAt);
  });
  it("removes the old image after clearing the photo", async () => {
    await saveMenuItemWithMediaCleanup("dish", { ...draft, image_url: null }, options, "old-photo");
    expect(mocks.remove).toHaveBeenCalledWith("old-photo");
  });
  it("keeps the old image when saving fails", async () => {
    mocks.rpc.mockResolvedValue({ error: { message: "INVALID_OPTION" } });
    await expect(saveMenuItemWithMediaCleanup("dish", draft, options, "old-photo")).rejects.toThrow("INVALID_OPTION");
    expect(mocks.remove).not.toHaveBeenCalled();
  });
  it("does not remove an unchanged image", async () => {
    await saveMenuItemWithMediaCleanup("dish", draft, options, "new-photo");
    expect(mocks.remove).not.toHaveBeenCalled();
  });
});