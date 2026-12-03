import { afterEach, describe, expect, it } from "vitest";
import {
  applyBrandColor,
  contrastRatio,
  isTooDarkForBackground,
  isTooLightForBackground,
  isValidBrandColor,
  readableTextColor,
} from "@/lib/brand-color";
import { chooseRestaurant, rememberRestaurant, uniqueRestaurants } from "@/lib/restaurant-choice";
import { assignableRoles, canManage, sortMembers, teamErrorText } from "@/features/team/logic";
import type { TeamMember } from "@/features/team/api";
import { isSetupComplete, setupSteps, type SetupInput } from "@/features/dashboard/setup-checklist";
import { adminErrorText } from "@/features/admin/texts";

describe("brand colour", () => {
  afterEach(() => applyBrandColor(null));

  it("accepts only #rrggbb", () => {
    expect(isValidBrandColor("#8c2a35")).toBe(true);
    expect(isValidBrandColor("#ABCDEF")).toBe(true);
    for (const bad of ["8c2a35", "#fff", "#12345g", "", null, undefined, "red"])
      expect(isValidBrandColor(bad)).toBe(false);
  });

  it("picks readable text: light on dark colours, dark on light colours", () => {
    expect(readableTextColor("#8c2a35")).toBe("#fbf8f8");
    expect(readableTextColor("#f5d142")).toBe("#141010");
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
  });

  it("warns for colours that disappear on the background", () => {
    expect(isTooLightForBackground("#f5f5f5")).toBe(true);
    expect(isTooLightForBackground("#141414")).toBe(false);
    expect(isTooDarkForBackground("#101010")).toBe(true);
    expect(isTooDarkForBackground("#8c2a35")).toBe(false);
  });

  it("sets and restores the theme variables", () => {
    const restore = applyBrandColor("#1f7a4d");
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe("#1f7a4d");
    restore();
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe("");
    applyBrandColor("not-a-colour")();
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe("");
  });
});

describe("restaurant choice", () => {
  const rows = [
    { restaurant_id: "b", restaurants: { name: "Zeezicht" } },
    { restaurant_id: "a", restaurants: { name: "Aperitief" } },
    { restaurant_id: "b", restaurants: { name: "Zeezicht" } },
  ];

  it("deduplicates and sorts by name", () => {
    expect(uniqueRestaurants(rows)).toEqual([
      { id: "a", name: "Aperitief" },
      { id: "b", name: "Zeezicht" },
    ]);
  });

  it("uses the remembered restaurant if still allowed, else the first", () => {
    const options = uniqueRestaurants(rows);
    window.localStorage.removeItem("k");
    expect(chooseRestaurant(options, "k")?.id).toBe("a");
    rememberRestaurant("k", "b");
    expect(chooseRestaurant(options, "k")?.id).toBe("b");
    rememberRestaurant("k", "gone");
    expect(chooseRestaurant(options, "k")?.id).toBe("a");
    expect(chooseRestaurant([], "k")).toBeNull();
  });
});

describe("team rules (mirror the database)", () => {
  const member = (role: TeamMember["role"], email = `${role}@x.be`): TeamMember => ({
    id: role,
    user_id: role,
    email,
    role,
    created_at: "",
    status: "active",
  });

  it("owner hands out every role, manager only waiter/kitchen", () => {
    expect(assignableRoles("owner")).toEqual(["owner", "manager", "waiter", "kitchen"]);
    expect(assignableRoles("manager")).toEqual(["waiter", "kitchen"]);
    expect(assignableRoles("waiter")).toEqual([]);
  });

  it("manager cannot change owners or managers", () => {
    expect(canManage("owner", member("owner"))).toBe(true);
    expect(canManage("manager", member("waiter"))).toBe(true);
    expect(canManage("manager", member("manager"))).toBe(false);
    expect(canManage("manager", member("owner"))).toBe(false);
  });

  it("sorts owners first, then by e-mail", () => {
    const sorted = sortMembers([
      member("kitchen"),
      member("waiter", "b@x.be"),
      member("owner"),
      member("waiter", "a@x.be"),
    ]);
    expect(sorted.map((m) => m.email)).toEqual(["owner@x.be", "a@x.be", "b@x.be", "kitchen@x.be"]);
  });

  it("translates error codes", () => {
    expect(teamErrorText(new Error("LAST_OWNER"))).toMatch(/minstens één eigenaar/);
    expect(teamErrorText(new Error("something odd"))).toMatch(/Probeer opnieuw/);
    expect(adminErrorText(new Error("Unauthorized: Invalid token"))).toMatch(/sessie is verlopen/);
    expect(adminErrorText(new Error("FORBIDDEN"))).toMatch(/Table ReFit-team/);
  });
});

describe("setup checklist", () => {
  const empty: SetupInput = {
    logoUrl: null,
    brandColor: null,
    openingHours: {},
    activeTables: 0,
    menuItems: 0,
    members: 1,
  };

  it("starts with nothing done", () => {
    const steps = setupSteps(empty);
    expect(steps.filter((s) => s.done)).toHaveLength(0);
    expect(isSetupComplete(steps)).toBe(false);
  });

  it("is complete once every step has real data", () => {
    const steps = setupSteps({
      logoUrl: null,
      brandColor: "#123456",
      openingHours: { mon: [["11:00", "14:00"]] },
      activeTables: 3,
      menuItems: 12,
      members: 2,
    });
    expect(isSetupComplete(steps)).toBe(true);
  });

  it("empty day lists do not count as opening hours", () => {
    const hours = setupSteps({ ...empty, openingHours: { mon: [], tue: [] } }).find(
      (s) => s.id === "hours",
    );
    expect(hours?.done).toBe(false);
  });
});

describe("new pages exist", () => {
  it("matches /admin, /dashboard/staff and /wachtwoord-instellen", async () => {
    const { QueryClient } = await import("@tanstack/react-query");
    const { createRouter, rootRouteId } = await import("@tanstack/react-router");
    const { routeTree } = await import("@/routeTree.gen");
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const path of ["/admin", "/dashboard/staff", "/wachtwoord-instellen"]) {
      expect(router.matchRoutes(path).at(-1)?.routeId).not.toBe(rootRouteId);
    }
  });
});
