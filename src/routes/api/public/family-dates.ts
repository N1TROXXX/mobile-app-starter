import { createFileRoute } from "@tanstack/react-router";

import { ById, FamilyDate, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(FamilyDate, []);

export const Route = createFileRoute("/api/public/family-dates")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createFamilyDate",
        input: create,
        output: FamilyDate,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("family_dates").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateFamilyDate",
        input: update,
        output: FamilyDate,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("family_dates").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteFamilyDate",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("family_dates").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
