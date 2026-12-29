import { createFileRoute } from "@tanstack/react-router";

import { ById, Account, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Account, []);

export const Route = createFileRoute("/api/public/accounts")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createAccount",
        input: create,
        output: Account,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("accounts").insert(snake(input)).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateAccount",
        input: update,
        output: Account,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("accounts").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteAccount",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("accounts").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
