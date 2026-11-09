import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Table ReFit" },
      { name: "description", content: "Table ReFit — restaurant operations app." },
      { property: "og:title", content: "Table ReFit" },
      { property: "og:description", content: "Table ReFit — restaurant operations app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <h1 className="text-5xl font-bold tracking-tight text-foreground">Table ReFit</h1>
    </main>
  );
}
