import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/documents-upload")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "startDocumentUpload",
        summary: "A one-time address the phone sends the file to; the file lands in the household's private folder",
        input: z.object({ fileName: z.string().trim().min(1).max(160) }),
        output: z.object({ path: z.string(), uploadUrl: z.string() }),
        handler: async ({ input, supabase }) => {
          const { data: household, error } = await supabase.from("households").select("id").maybeSingle();
          if (error) throw error;
          if (!household) throw apiError(403, "Not a household member");
          const safe = input.fileName.replace(/[^\w.\-]+/g, "_").slice(-80);
          const path = `${household.id}/${crypto.randomUUID()}-${safe}`;
          const { data, error: signError } = await supabase.storage.from("documents").createSignedUploadUrl(path);
          if (signError) throw signError;
          return { path, uploadUrl: data.signedUrl };
        },
      }),
    ),
  },
});
