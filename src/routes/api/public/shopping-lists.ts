import { createFileRoute } from "@tanstack/react-router";

import { ById, ShoppingList, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(ShoppingList, ["systemKey"]);

export const Route = createFileRoute("/api/public/shopping-lists")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createShoppingList",
        input: create,
        output: ShoppingList,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("shopping_lists").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateShoppingList",
        input: update,
        output: ShoppingList,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("shopping_lists").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteShoppingList",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("shopping_lists").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
