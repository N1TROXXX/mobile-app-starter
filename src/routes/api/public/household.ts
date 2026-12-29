import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Household, Snapshot, camel, hhmm, snake } from "@/lib/api-schemas/ourhome";
import { apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";

type S = z.input<typeof Snapshot>;

export const Route = createFileRoute("/api/public/household")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSnapshot",
        summary: "Everything the household shares except transactions",
        output: Snapshot,
        handler: async ({ supabase, userId }) => {
          const [household, members, profiles, invites, accounts, categories, recurring, bills, goals, lists, items, products, events, tasks, notes, family, dates, documents] =
            await Promise.all([
              supabase.from("households").select().maybeSingle(),
              supabase.from("household_members").select().order("created_at"),
              supabase.from("profiles").select(),
              supabase.from("household_invites").select().order("created_at"),
              supabase.from("accounts").select().order("created_at"),
              supabase.from("categories").select().order("created_at").order("id"),
              supabase.from("recurring_rules").select().order("next_on"),
              supabase.from("bills").select().order("due_on", { ascending: false }).order("id").limit(600),
              supabase.from("savings_goals").select().order("created_at"),
              supabase.from("shopping_lists").select().order("created_at").order("id"),
              supabase.from("shopping_items").select().order("created_at").order("id").limit(1000),
              supabase.from("shopping_products").select().order("times_added", { ascending: false }).limit(40),
              supabase.from("events").select().order("on_date").order("id").limit(1000),
              supabase.from("tasks").select().order("created_at", { ascending: false }).order("id").limit(600),
              supabase.from("notes").select().order("updated_at", { ascending: false }).limit(300),
              supabase.from("family_members").select().order("created_at"),
              supabase.from("family_dates").select().order("on_date").limit(500),
              supabase.from("documents").select().order("created_at", { ascending: false }).limit(500),
            ]);
          for (const r of [household, members, profiles, invites, accounts, categories, recurring, bills, goals, lists, items, products, events, tasks, notes, family, dates, documents]) {
            if (r.error) throw r.error;
          }
          if (!household.data) throw apiError(403, "Not a household member");
          const profileOf = new Map((profiles.data ?? []).map((p) => [p.user_id, p]));
          return {
            me: userId,
            household: camel<z.input<typeof Household>>(household.data),
            members: (members.data ?? []).map((m) => {
              const p = profileOf.get(m.user_id);
              return { userId: m.user_id, role: m.role, displayName: p?.display_name ?? "", language: p?.language ?? "en", theme: p?.theme ?? "system" };
            }),
            invites: (invites.data ?? []).map((r) => camel<S["invites"][number]>(r)),
            accounts: (accounts.data ?? []).map((r) => camel<S["accounts"][number]>(r)),
            categories: (categories.data ?? []).map((r) => camel<S["categories"][number]>(r)),
            recurring: (recurring.data ?? []).map((r) => camel<S["recurring"][number]>(r)),
            bills: (bills.data ?? []).map((r) => camel<S["bills"][number]>(r)),
            goals: (goals.data ?? []).map((r) => camel<S["goals"][number]>(r)),
            lists: (lists.data ?? []).map((r) => camel<S["lists"][number]>(r)),
            items: (items.data ?? []).map((i) => ({ ...camel<S["items"][number]>(i), quantity: Number(i.quantity) })),
            products: (products.data ?? []).map((r) => camel<S["products"][number]>(r)),
            events: (events.data ?? []).map((e) => ({ ...camel<S["events"][number]>(e), startTime: hhmm(e.start_time), endTime: hhmm(e.end_time) })),
            tasks: (tasks.data ?? []).map((r) => camel<S["tasks"][number]>(r)),
            notes: (notes.data ?? []).map((r) => camel<S["notes"][number]>(r)),
            family: (family.data ?? []).map((r) => camel<S["family"][number]>(r)),
            dates: (dates.data ?? []).map((r) => camel<S["dates"][number]>(r)),
            documents: (documents.data ?? []).map((r) => camel<S["documents"][number]>(r)),
          };
        },
      }),
      apiPatch({
        name: "updateHousehold",
        input: Household.omit({ id: true }).partial(),
        output: Household,
        handler: async ({ input, supabase }) => {
          const { data: current, error: readError } = await supabase.from("households").select("id").maybeSingle();
          if (readError) throw readError;
          if (!current) throw apiError(403, "Not a household member");
          const { data, error } = await supabase.from("households").update(snake(input)).eq("id", current.id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
    ),
  },
});
