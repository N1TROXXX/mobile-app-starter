import { createFileRoute } from "@tanstack/react-router";

import { ById, FamilyMember, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(FamilyMember, ["userId"]);

export const Route = createFileRoute("/api/public/family-members")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createFamilyMember",
        input: create,
        output: FamilyMember,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("family_members").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateFamilyMember",
        input: update,
        output: FamilyMember,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("family_members").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteFamilyMember",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("family_members").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
