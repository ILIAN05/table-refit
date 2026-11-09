// TEMPORARY one-off: creates the demo manager account. Removed after first run.
import { createFileRoute } from "@tanstack/react-router";

const DEMO_EMAIL = "demo@tablerefit.be";
const DEMO_RESTAURANT_ID = "d0000000-0000-4000-8000-000000000001";

export const Route = createFileRoute("/api/public/setup-demo-user")({
  server: {
    handlers: {
      POST: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const password = process.env.DEMO_MANAGER_PASSWORD;
        if (!password) return Response.json({ error: "missing secret" }, { status: 500 });

        const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
        if (list?.users.some((u) => u.email === DEMO_EMAIL)) {
          return Response.json({ status: "already exists" });
        }
        const { data, error } = await supabaseAdmin.auth.admin.createUser({
          email: DEMO_EMAIL,
          password,
          email_confirm: true,
        });
        if (error || !data.user) return Response.json({ error: error?.message }, { status: 500 });

        const { error: memberError } = await supabaseAdmin.from("restaurant_members").insert({
          restaurant_id: DEMO_RESTAURANT_ID,
          user_id: data.user.id,
          role: "manager",
        });
        if (memberError) return Response.json({ error: memberError.message }, { status: 500 });
        return Response.json({ status: "created" });
      },
    },
  },
});
