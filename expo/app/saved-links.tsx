import { useState } from "react";
import { Linking } from "react-native";
import { Page, Row, Sheet, Empty, IconButton } from "@/components/app";
import { useForm } from "@/components/form";
import { useHome } from "@/lib/store";
import { useLifestyle } from "@/lib/lifestyle";
import { phrase } from "@/lib/lifestyle-i18n";
import {
  createSavedLink,
  updateSavedLink,
  deleteSavedLink,
  type CreateSavedLinkOutput,
} from "@/lib/api.gen";
export default function Links() {
  const h = useHome(),
    l = useLifestyle(),
    f = useForm();
  const { lang, t } = h;
  const open = (r?: CreateSavedLinkOutput) =>
    f.open({
      title: phrase(lang, "newLink"),
      fields: [
        { key: "title", type: "text", label: t("title"), required: true },
        { key: "url", type: "text", label: "URL", required: true },
        { key: "category", type: "text", label: t("category") },
        { key: "note", label: t("note"), type: "multiline" },
      ],
      initial: r ? { ...r } : {},
      onSubmit: async (v) => {
        const body = {
          title: String(v["title"]),
          url: String(v["url"]),
          category: String(v["category"] || "other"),
          note: String(v["note"] || ""),
        };
        const ok = await h.run(() =>
          r ? updateSavedLink({ ...body, id: r.id }) : createSavedLink(body),
        );
        await l.refresh();
        return ok;
      },
      onDelete: r
        ? async () => {
            const ok = await h.run(() => deleteSavedLink({ id: r.id }));
            await l.refresh();
            return ok;
          }
        : undefined,
    });
  return (
    <>
      <Page
        tab={false}
        actions={<IconButton name="plus" label={t("add")} onPress={() => open()} />}
      >
        <Sheet>
          {l.data?.links.map((a) => (
            <Row
              key={a.id}
              title={a.title}
              detail={a.note || a.url}
              onPress={() => void Linking.openURL(a.url)}
              trailing={<IconButton name="pencil" label={t("edit")} onPress={() => open(a)} />}
            />
          ))}
        </Sheet>
        {!l.data?.links.length ? (
          <Empty
            icon="link"
            title={phrase(lang, "emptyLinks")}
            action={phrase(lang, "newLink")}
            onAction={() => open()}
          />
        ) : null}
      </Page>
      {f.element}
    </>
  );
}
