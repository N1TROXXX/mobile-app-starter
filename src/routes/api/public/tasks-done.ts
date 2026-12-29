import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Task, camel } from "@/lib/api-schemas/ourhome";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/tasks-done")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "setTaskDone",
        summary: "Completing a repeating task schedules its next occurrence",
        input: z.object({ id: z.uuid(), done: z.boolean(), today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
        output: Task,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("complete_task", { p_id: input.id, p_done: input.done, p_today: input.today });
          if (error) throw error;
          return camel(data);
        },
      }),
    ),
  },
});
