import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ById, Ok, ShoppingItem, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(ShoppingItem, ["checkedAt", "createdAt"]);
type Row = { quantity: number | string } & Record<string, unknown>;
const out = <T extends Row>(row: T) => ({ ...camel<z.input<typeof ShoppingItem>>(row), quantity: Number(row.quantity) });

export const Route = createFileRoute("/api/public/shopping-items")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createShoppingItem",
        input: create,
        output: ShoppingItem,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("shopping_items").insert(snake(input)).select().single();
          if (error) throw error;
          // Remember the product so it can be offered again; a failure here must not lose the item.
          const key = input.name.toLowerCase();
          const { data: known } = await supabase.from("shopping_products").select("id, times_added").eq("name_key", key).maybeSingle();
          if (known) {
            await supabase
              .from("shopping_products")
              .update({ times_added: known.times_added + 1, category: input.category, price_minor: input.priceMinor, updated_at: new Date().toISOString() })
              .eq("id", known.id);
          } else {
            await supabase.from("shopping_products").insert({ name: input.name, name_key: key, category: input.category, price_minor: input.priceMinor });
          }
          return out(data);
        },
      }),
      apiPatch({
        name: "updateShoppingItem",
        input: update.extend({ checked: z.boolean().optional() }),
        output: ShoppingItem,
        handler: async ({ input, supabase }) => {
          const { id, checked, ...rest } = input;
          const patch = { ...snake(rest), ...(checked === undefined ? {} : { checked_at: checked ? new Date().toISOString() : null }) };
          const { data, error } = await supabase.from("shopping_items").update(patch).eq("id", id).select().single();
          if (error) throw error;
          return out(data);
        },
      }),
      apiDelete({
        name: "deleteShoppingItem",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("shopping_items").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
