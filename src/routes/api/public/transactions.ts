import { createFileRoute } from "@tanstack/react-router";

import { ById, Transaction, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Transaction, ["recurringId"]);

export const Route = createFileRoute("/api/public/transactions")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createTransaction",
        input: create,
        output: Transaction,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("transactions").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateTransaction",
        input: update,
        output: Transaction,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("transactions").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteTransaction",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("transactions").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
