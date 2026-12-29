import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ById, Document, Ok, camel, inputs, snake } from "@/lib/api-schemas/ourhome";
import { apiDelete, apiError, apiGet, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";

const { create, update } = inputs(Document, ["createdAt", "mimeType", "sizeBytes"]);

export const Route = createFileRoute("/api/public/documents")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getDocumentLink",
        summary: "A link to open one document, valid for five minutes",
        input: ById,
        output: z.object({ url: z.string() }),
        handler: async ({ input, supabase }) => {
          const { data: doc, error } = await supabase.from("documents").select("storage_path").eq("id", input.id).single();
          if (error) throw error;
          const { data, error: signError } = await supabase.storage.from("documents").createSignedUrl(doc.storage_path, 300);
          if (signError) throw apiError(404, "File not found");
          return { url: data.signedUrl };
        },
      }),
      apiPost({
        name: "createDocument",
        summary: "Saves the details of a file already uploaded with startDocumentUpload",
        input: create.extend({ path: z.string().min(1).max(400), mimeType: z.string().max(120), sizeBytes: z.number().int().min(0) }),
        output: Document,
        handler: async ({ input, supabase }) => {
          const { path, ...rest } = input;
          const { data: household, error: hError } = await supabase.from("households").select("id").maybeSingle();
          if (hError) throw hError;
          if (!household || !path.startsWith(`${household.id}/`)) throw apiError(403, "Not allowed");
          const { data, error } = await supabase.from("documents").insert({ ...snake(rest), storage_path: path }).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiPatch({
        name: "updateDocument",
        input: update,
        output: Document,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const { data, error } = await supabase.from("documents").update(snake(rest)).eq("id", id).select().single();
          if (error) throw error;
          return camel(data);
        },
      }),
      apiDelete({
        name: "deleteDocument",
        input: ById,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { data: doc, error: readError } = await supabase.from("documents").select("storage_path").eq("id", input.id).single();
          if (readError) throw readError;
          const { error: fileError } = await supabase.storage.from("documents").remove([doc.storage_path]);
          if (fileError) throw fileError;
          const { error } = await supabase.from("documents").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
