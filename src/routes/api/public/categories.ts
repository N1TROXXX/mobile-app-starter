import { createFileRoute } from "@tanstack/react-router";

import { ById, Category, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Category, ["systemKey"]);

export const Route = createFileRoute("/api/public/categories")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createCategory",
        input: create,
        output: Category,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("categories").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateCategory",
        input: update,
        output: Category,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("categories").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteCategory",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("categories").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
