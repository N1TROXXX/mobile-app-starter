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
          const { data, error } = await supabase.rpc("pay_bill", { p_id: input.id, p_paid_on: input.paidOn as unknown as string });
          if (error) throw error;
          return camel(data);
        },
      }),
    ),
  },
});
