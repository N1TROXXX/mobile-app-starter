import { createFileRoute } from "@tanstack/react-router";

import { ById, Note, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Note, ["updatedAt"]);

export const Route = createFileRoute("/api/public/notes")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createNote",
        input: create,
        output: Note,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("notes").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateNote",
        input: update,
        output: Note,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("notes").update({ ...snake(rest), updated_at: new Date().toISOString() }).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteNote",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("notes").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
