import { createFileRoute } from "@tanstack/react-router";
import { StaffLoginPage, type LoginRedirect } from "@/features/staff/StaffLoginPage";

const ALLOWED: LoginRedirect[] = ["/kitchen", "/demo", "/staff", "/dashboard", "/admin"];

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { redirect?: LoginRedirect } => {
    const r = search["redirect"];
    return ALLOWED.includes(r as LoginRedirect) ? { redirect: r as LoginRedirect } : {};
  },
  head: () => ({
    meta: [
      { title: "Personeel aanmelden – Table ReFit" },
      { name: "description", content: "Aanmelden voor restaurantpersoneel van Table ReFit." },
      { property: "og:title", content: "Personeel aanmelden – Table ReFit" },
      { property: "og:description", content: "Aanmelden voor restaurantpersoneel van Table ReFit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginRoute,
});

function LoginRoute() {
  const { redirect } = Route.useSearch();
  return <StaffLoginPage redirectTo={redirect} />;
}
