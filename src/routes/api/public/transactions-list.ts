import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Transaction, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const { create } = inputs(Transaction, ["recurringId"]);
const PAGE = 1000;

export const Route = createFileRoute("/api/public/transactions-list")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listTransactions",
        summary: "Creates what repeating rules are due, then returns every transaction from a date on",
        input: z.object({ from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
        output: z.object({ transactions: z.array(Transaction) }),
        handler: async ({ input, supabase }) => {
          const { error: recurError } = await supabase.rpc("materialize_recurring", { p_today: input.today });
          if (recurError) throw recurError;
          const rows = [];
          for (let offset = 0; ; ) {
            const { data, error } = await supabase
              .from("transactions")
              .select()
              .gte("occurred_on", input.from)
              .order("occurred_on", { ascending: false })
              .order("id")
              .range(offset, offset + PAGE - 1);
            if (error) throw error;
            rows.push(...data);
            if (data.length === 0 || rows.length >= 20000) break;
            offset += data.length;
            if (data.length < PAGE) break;
          }
          return { transactions: rows.map((r) => camel<z.input<typeof Transaction>>(r)) };
        },
      }),
      apiPost({
        name: "importTransactions",
        input: z.object({ rows: z.array(create).min(1).max(500) }),
        output: z.object({ imported: z.number() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("transactions").insert(input.rows.map((r) => snake(r)));
          if (error) throw error;
          return { imported: input.rows.length };
        },
      }),
    ),
  },
});
