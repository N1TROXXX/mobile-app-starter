import { createFileRoute } from "@tanstack/react-router";
import type { z } from "zod/v4";

import { ById, Event, Ok, camel, inputs, snake, hhmm } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Event, []);

export const Route = createFileRoute("/api/public/events")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createEvent",
        input: create,
        output: Event,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("events").insert(snake(input)).select().single();
          if (error) throw error;
          return { ...camel<z.input<typeof Event>>(data), startTime: hhmm(data.start_time), endTime: hhmm(data.end_time) };
        },
      }),
      apiPatch({
        name: "updateEvent",
        input: update,
        output: Event,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("events").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return { ...camel<z.input<typeof Event>>(data), startTime: hhmm(data.start_time), endTime: hhmm(data.end_time) };
        },
      }),
      apiDelete({
        name: "deleteEvent",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("events").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
