import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Bill, camel } from "@/lib/api-schemas/ourhome";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/bills-pay")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "setBillPaid",
        summary: "Paying a bill records one expense; un-paying removes it, so a bill is never counted twice",
        input: z.object({ id: z.uuid(), paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable() }),
        output: Bill,
        handler: async ({ input, supabase }) => {
          const { data: bill, error: readError } = await supabase.from("bills").select().eq("id", input.id).single();
          if (readError) throw readError;
          if (input.paidOn && !bill.paid_on) {
            const { data: tx, error: txError } = await supabase
              .from("transactions")
              .insert({ type: "expense", amount_minor: bill.amount_minor, occurred_on: input.paidOn, title: bill.name, category_id: bill.category_id, account_id: bill.account_id })
              .select("id")
              .single();
            if (txError) throw txError;
            const { data, error } = await supabase.from("bills").update({ paid_on: input.paidOn, transaction_id: tx.id }).eq("id", bill.id).select().single();
            if (error) throw error;
            return camel(data);
          }
          if (!input.paidOn && bill.paid_on) {
            if (bill.transaction_id) {
              const { error: delError } = await supabase.from("transactions").delete().eq("id", bill.transaction_id);
              if (delError) throw delError;
            }
            const { data, error } = await supabase.from("bills").update({ paid_on: null, transaction_id: null }).eq("id", bill.id).select().single();
            if (error) throw error;
            return camel(data);
          }
          return camel(bill);
        },
      }),
    ),
  },
});
