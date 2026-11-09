import { createFileRoute } from "@tanstack/react-router";
import { GuestPage } from "@/features/guest/GuestPage";

export const Route = createFileRoute("/t/$token")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Bestellen aan tafel – Table ReFit" },
      { name: "description", content: "Bekijk het menu en bestel rechtstreeks vanaf je tafel." },
      { property: "og:title", content: "Bestellen aan tafel – Table ReFit" },
      { property: "og:description", content: "Bekijk het menu en bestel rechtstreeks vanaf je tafel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GuestRoute,
});

function GuestRoute() {
  const { token } = Route.useParams();
  return <GuestPage token={token} />;
}
