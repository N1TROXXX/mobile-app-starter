import { useState } from "react";
import { Linking, ScrollView, View } from "react-native";

import { Chip, Empty, Icon, IconButton, Page, PrimaryButton, Row, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { useToast } from "@/components/ui/Toast";
import { createDocument, deleteDocument, getDocumentLink, startDocumentUpload, updateDocument } from "@/lib/api.gen";
import { canPickFiles, pickFile, type PickedFile } from "@/lib/files";
import { formHelpers as h } from "@/lib/forms";
import { formatFull } from "@/lib/i18n";
import { useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { diffDays } from "@/lib/time";

type Kind = "receipt" | "warranty" | "other";
const kindOf = (v: unknown): Kind => (v === "receipt" || v === "warranty" ? v : "other");

export default function Documents() {
  const { t, lang, snap, today, run } = useHome();
  const c = useThemeColors();
  const form = useForm();
  const toast = useToast();
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const docs = snap.documents.filter((d) => filter === "all" || d.kind === filter);
  const kinds = [{ value: "receipt", label: t("receipt") }, { value: "warranty", label: t("warranty") }, { value: "other", label: t("otherDoc") }];
  const fields = [
    { key: "name", label: t("name"), type: "text" as const, required: true },
    { key: "kind", label: t("kind"), type: "choice" as const, required: true, options: kinds },
    { key: "expiresOn", label: t("validUntil"), type: "date" as const, nullable: true },
    { key: "note", label: t("note"), type: "multiline" as const },
  ];

  const upload = async (file: PickedFile, v: Record<string, unknown>) => {
    setBusy(true);
    const ok = await run(async () => {
      const { path, uploadUrl } = await startDocumentUpload({ fileName: file.name });
      const body = await (await fetch(file.uri)).blob();
      const sent = await fetch(uploadUrl, { method: "PUT", headers: { "content-type": file.mimeType }, body });
      if (!sent.ok) throw new Error("upload failed");
      await createDocument({ path, name: h.str(v["name"]), kind: kindOf(v["kind"]), expiresOn: h.strOrNull(v["expiresOn"]), note: h.str(v["note"]), mimeType: file.mimeType, sizeBytes: file.size });
    });
    setBusy(false);
    return ok;
  };
  const add = async () => {
    if (!canPickFiles) return toast.show({ message: t("pickerMissing") });
    let file: PickedFile | null = null;
    try {
      file = await pickFile(["application/pdf", "image/*", "*/*"]);
    } catch {
      toast.show({ message: t("openFailed") });
    }
    if (!file) return;
    const picked = file;
    form.open({
      title: t("newDocument"),
      fields,
      initial: { name: picked.name.replace(/\.[^.]+$/, ""), kind: filter === "all" ? "receipt" : filter, expiresOn: null, note: "" },
      onSubmit: (v) => upload(picked, v),
    });
  };
  const edit = (d: (typeof snap.documents)[number]) =>
    form.open({
      title: t("editDocument"),
      fields,
      initial: { name: d.name, kind: d.kind, expiresOn: d.expiresOn, note: d.note },
      onSubmit: (v) => run(() => updateDocument({ id: d.id, name: h.str(v["name"]), kind: kindOf(v["kind"]), expiresOn: h.strOrNull(v["expiresOn"]), note: h.str(v["note"]) })),
      onDelete: () => run(() => deleteDocument({ id: d.id }), t("deleted")),
    });
  const open = async (id: string) => {
    try {
      const { url } = await getDocumentLink({ id });
      await Linking.openURL(url);
    } catch {
      toast.show({ message: t("openFailed") });
    }
  };
  const size = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(b / 1024))} kB`);

  return (
    <>
      <Page tab={false}>
        <PrimaryButton label={busy ? t("uploading") : t("newDocument")} busy={busy} onPress={() => void add()} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginVertical: 16 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {[["all", t("all")], ["receipt", t("receipts")], ["warranty", t("warranties")], ["other", t("otherDoc")]].map(([v = "", label = ""]) => (
            <Chip key={v} label={label} selected={filter === v} onPress={() => setFilter(v)} />
          ))}
        </ScrollView>
        {docs.length === 0 ? (
          <Empty icon="folder" title={t("noDocuments")} body={t("noDocumentsBody")} />
        ) : (
          <Sheet>
            {docs.map((d, i) => {
              const left = d.expiresOn ? diffDays(today, d.expiresOn) : null;
              return (
                <Row
                  key={d.id}
                  title={d.name}
                  detail={[t(d.kind === "receipt" ? "receipt" : d.kind === "warranty" ? "warranty" : "otherDoc"), size(d.sizeBytes), d.expiresOn ? (left !== null && left < 0 ? t("expired") : left !== null && left <= 60 ? t("expiresIn", { n: left }) : `${t("validUntil")} ${formatFull(lang, d.expiresOn)}`) : null].filter(Boolean).join(" · ")}
                  lead={<Icon name={d.mimeType.startsWith("image/") ? "photo" : "doc.text"} color={c.primary} />}
                  onPress={() => void open(d.id)}
                  trailing={<IconButton name="pencil" label={`${t("edit")}: ${d.name}`} onPress={() => edit(d)} />}
                  last={i === docs.length - 1}
                />
              );
            })}
          </Sheet>
        )}
      </Page>
      {form.element}
    </>
  );
}
