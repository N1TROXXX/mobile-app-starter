import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Language, Ok, Theme, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateProfile",
        input: z.object({ displayName: z.string().trim().min(1).max(60), language: Language, theme: Theme }).partial(),
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("profiles").update(snake(input)).eq("user_id", userId);
          if (error) throw error;
          if (input.displayName) {
            const { error: famError } = await supabase.from("family_members").update({ name: input.displayName }).eq("user_id", userId);
            if (famError) throw famError;
          }
          return { ok: true as const };
        },
      }),
      apiDelete({
        name: "deleteMyAccount",
        summary: "Removes the caller's own sign-in; household data stays with the remaining member",
        output: Ok,
        handler: async ({ userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error: memberError } = await supabaseAdmin.from("household_members").delete().eq("user_id", userId);
          if (memberError) throw memberError;
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
