import { createFileRoute } from "@tanstack/react-router";

import { ById, Recurring, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Recurring, []);

export const Route = createFileRoute("/api/public/recurring")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createRecurring",
        input: create,
        output: Recurring,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("recurring_rules").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateRecurring",
        input: update,
        output: Recurring,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("recurring_rules").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteRecurring",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("recurring_rules").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
