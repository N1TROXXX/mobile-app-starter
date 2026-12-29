import { createFileRoute } from "@tanstack/react-router";

import { ById, Goal, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Goal, []);

export const Route = createFileRoute("/api/public/goals")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createGoal",
        input: create,
        output: Goal,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("savings_goals").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateGoal",
        input: update,
        output: Goal,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("savings_goals").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteGoal",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("savings_goals").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
