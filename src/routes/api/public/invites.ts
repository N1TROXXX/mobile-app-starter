import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ById, Invite, Ok, camel } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiError, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/invites")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createInvite",
        input: z.object({ email: z.email().max(200) }),
        output: Invite,
        handler: async ({ input, supabase }) => {
          const [members, invites] = await Promise.all([
            supabase.from("household_members").select("user_id"),
            supabase.from("household_invites").select("id"),
          ]);
          if (members.error) throw members.error;
          if (invites.error) throw invites.error;
          if (members.data.length + invites.data.length >= 2) throw apiError(409, "The household already has two adults");
          const { data, error } = await supabase.from("household_invites").insert({ email: input.email.toLowerCase() }).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteInvite",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("household_invites").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
