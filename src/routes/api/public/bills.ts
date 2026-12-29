import { createFileRoute } from "@tanstack/react-router";

import { ById, Bill, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Bill, ["transactionId", "recurringId", "paidOn"]);

export const Route = createFileRoute("/api/public/bills")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createBill",
        input: create,
        output: Bill,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("bills").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateBill",
        input: update,
        output: Bill,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("bills").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteBill",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("bills").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
