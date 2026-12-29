import { createFileRoute } from "@tanstack/react-router";

import { ById, Task, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Task, ["doneAt"]);

export const Route = createFileRoute("/api/public/tasks")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createTask",
        input: create,
        output: Task,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("tasks").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateTask",
        input: update,
        output: Task,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("tasks").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteTask",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("tasks").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
