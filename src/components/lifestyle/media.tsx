import { useState, useEffect } from "react";
import { ImagePlus, X } from "lucide-react";
import { operation } from "@/lib/household/api";
import { useLifestyle } from "@/lib/lifestyle/store";
import { Button } from "@/components/ui/button";
import { useHousehold } from "@/lib/household/store";
import { phrase } from "@/lib/lifestyle/i18n";
export async function preparePhoto(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || /heic|heif/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const factor = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * factor);
  canvas.height = Math.round(bitmap.height * factor);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image unavailable"))),
      "image/jpeg",
      0.85,
    ),
  );
  return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
}
export function PrivatePhoto({
  id,
  className = "",
  priority = false,
}: {
  id: string;
  className?: string;
  priority?: boolean;
}) {
  const [url, setUrl] = useState(""),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    void operation<{ url: string }>("getMediaLink", { id })
      .then((a) => {
        if (live) setUrl(a.url);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [id]);
  return url && !failed ? (
    <img
      src={url}
      alt=""
      width={1200}
      height={800}
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      className={className}
    />
  ) : (
    <div className={"flex items-center justify-center bg-secondary " + className}>
      <ImagePlus size={25} />
    </div>
  );
}
export function MediaControl({ kind, parentId }: { kind: string; parentId: string }) {
  const h = useHousehold(),
    l = useLifestyle();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const rows =
    l.data?.attachments.filter((a) => a.parentKind === kind && a.parentId === parentId) ?? [];
  const upload = async (file: File) => {
    setBusy(true);
    setError("");
    try {
      const ready = await preparePhoto(file);
      const a = await operation<{ id: string; uploadUrl: string }>("startMediaUpload", {
        parentKind: kind,
        parentId,
        name: ready.name,
        mimeType: ready.type,
        sizeBytes: ready.size,
      });
      const res = await fetch(a.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": ready.type },
        body: ready,
      });
      if (!res.ok) {
        await operation("deleteMedia", { id: a.id });
        throw new Error();
      }
      await l.refresh();
    } catch {
      setError("Could not upload this file. Try a JPEG, PNG, WebP or PDF under 15 MB.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-3">
        {rows.map((a) => (
          <div key={a.id} className="relative w-28">
            {a.mimeType.startsWith("image/") ? (
              <PrivatePhoto id={a.id} className="h-24 w-28 rounded-xl object-cover" />
            ) : (
              <Button
                variant="outline"
                onClick={() =>
                  void operation<{ url: string }>("getMediaLink", { id: a.id }).then((a) =>
                    window.open(a.url, "_blank", "noopener,noreferrer"),
                  )
                }
              >
                {a.name}
              </Button>
            )}
            {a.createdBy === h.snap?.me ? (
              <Button
                variant="secondary"
                size="icon"
                className="absolute -right-1 -top-1 rounded-full"
                aria-label={h.t("delete")}
                onClick={() => void operation("deleteMedia", { id: a.id }).then(l.refresh)}
              >
                <X size={14} />
              </Button>
            ) : null}
          </div>
        ))}
      </div>
      <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-sm">
        <ImagePlus size={16} />
        {busy ? h.t("uploading") : phrase(h.lang, "photo")}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = "";
          }}
        />
      </label>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
