import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Task, camel } from "@/lib/api-schemas/ourhome";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { nextOccurrence } from "@/lib/dates";

export const Route = createFileRoute("/api/public/tasks-done")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "setTaskDone",
        summary: "Completing a repeating task schedules its next occurrence",
        input: z.object({ id: z.uuid(), done: z.boolean(), today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
        output: Task,
        handler: async ({ input, supabase }) => {
          const { data: task, error: readError } = await supabase.from("tasks").select().eq("id", input.id).single();
          if (readError) throw readError;
          const wasDone = task.done_at !== null;
          const { data, error } = await supabase
            .from("tasks")
            .update({ done_at: input.done ? new Date().toISOString() : null })
            .eq("id", task.id)
            .select()
            .single();
          if (error) throw error;
          if (input.done && !wasDone && task.recurrence !== "none") {
            const { error: nextError } = await supabase.from("tasks").insert({
              title: task.title,
              notes: task.notes,
              kind: task.kind,
              assignee_user_id: task.assignee_user_id,
              priority: task.priority,
              recurrence: task.recurrence,
              due_on: nextOccurrence(task.due_on ?? input.today, task.recurrence, input.today),
            });
            if (nextError) throw nextError;
          }
          return camel(data);
        },
      }),
    ),
  },
});
