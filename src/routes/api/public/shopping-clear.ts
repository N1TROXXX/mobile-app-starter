import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Ok } from "@/lib/api-schemas/ourhome";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/shopping-clear")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "clearCheckedItems",
        input: z.object({ listId: z.uuid() }),
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("shopping_items").delete().eq("list_id", input.listId).not("checked_at", "is", null);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
