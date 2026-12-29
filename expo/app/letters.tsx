import {stockholmTime,stockholmParts} from "@/lib/stockholm";
import { useState } from "react";
import { View, Text } from "react-native";
import { Page, Row, Sheet, Empty, IconButton, Chip, Display, Muted } from "@/components/app";
import { useForm } from "@/components/form";
import { useHome } from "@/lib/store";
import { useLifestyle } from "@/lib/lifestyle";
import { phrase } from "@/lib/lifestyle-i18n";
import {
  createLetter,
  updateLetter,
  deleteLetter,
  openLetter,
  type CreateLetterOutput,
} from "@/lib/api.gen";
export default function Letters() {
  const h = useHome(),
    l = useLifestyle(),
    f = useForm();
  const { lang, t, snap } = h;
  const [tab, setTab] = useState<"received" | "sent" | "draft" | "scheduled">("received"),
    [read, setRead] = useState<CreateLetterOutput | null>(null);
  const open = (r?: CreateLetterOutput) =>
    f.open({
      title: phrase(lang, "write"),
      fields: [
        {
          key: "recipientId",
          label: t("members"),
          type: "choice",
          required: true,
          options: snap.members
            .filter((a) => a.userId !== snap.me)
            .map((a) => ({ value: a.userId, label: a.displayName })),
        },
        { key: "title", type: "text", label: t("title"), required: true },
        { key: "body", label: t("note"), type: "multiline", required: true },
        {
          key: "status",
          label: t("kind"),
          type: "choice",
          options: [
            { value: "draft", label: phrase(lang, "draft") },
            { value: "sent", label: phrase(lang, "send") },
          ],
        },
        { key: "deliverOn", label: t("date"), type: "date" },
        { key: "deliverTime", label: t("starts"), type: "time" },
      ],
      initial: {
        ...r,
        recipientId: r?.recipientId ?? snap.members.find((a) => a.userId !== snap.me)?.userId,
        status: r?.status ?? "draft",
        deliverOn: (r?.deliverAt?stockholmParts(r.deliverAt).day:undefined) ?? h.today,
        deliverTime: (r?.deliverAt?stockholmParts(r.deliverAt).clock:undefined) ?? "09:00",
      },
      onSubmit: async (v) => {
        const body = {
          recipientId: String(v["recipientId"]),
          title: String(v["title"]),
          body: String(v["body"]),
          status: v["status"] === "sent" ? ("sent" as const) : ("draft" as const),
          deliverAt:
            v["status"] === "sent"
              ? stockholmTime(String(v["deliverOn"]),String(v["deliverTime"]||"09:00"))
              : null,
        };
        const ok = await h.run(() =>
          r ? updateLetter({ ...body, id: r.id }) : createLetter(body),
        );
        await l.refresh();
        return ok;
      },
      onDelete: r
        ? async () => {
            const ok = await h.run(() => deleteLetter({ id: r.id }));
            await l.refresh();
            return ok;
          }
        : undefined,
    });
  const rows =
    l.data?.letters.filter((a) =>
      tab === "received"
        ? a.recipientId === snap.me
        : tab === "draft"
          ? a.senderId === snap.me && a.status === "draft"
          : tab === "scheduled"
            ? a.senderId === snap.me &&
              a.status === "sent" &&
              Date.parse(a.deliverAt ?? "") > Date.now()
            : a.senderId === snap.me &&
              a.status === "sent" &&
              Date.parse(a.deliverAt ?? "") <= Date.now(),
    ) ?? [];
  return (
    <>
      <Page
        tab={false}
        actions={
          snap.members.length === 2 ? (
            <IconButton name="plus" label={phrase(lang, "write")} onPress={() => open()} />
          ) : undefined
        }
      >
        <View className="mb-margin flex-row flex-wrap gap-stack">
          {(["received", "sent", "draft", "scheduled"] as const).map((a) => (
            <Chip
              key={a}
              label={phrase(lang, a)}
              selected={tab === a}
              onPress={() => {
                setRead(null);
                setTab(a);
              }}
            />
          ))}
        </View>
        {read ? (
          <View className="rounded-card bg-card p-margin">
            <Display size={28}>{read.title}</Display>
            <Text className="mt-group text-[17px] leading-[28px] text-foreground">{read.body}</Text>
            <Muted className="mt-group">{h.nameOf(read.senderId)}</Muted>
          </View>
        ) : (
          <Sheet>
            {rows.map((a) => (
              <Row
                key={a.id}
                title={a.title}
                detail={h.nameOf(a.senderId === snap.me ? a.recipientId : a.senderId)}
                onPress={() => {
                  if (
                    a.senderId === snap.me &&
                    (a.status === "draft" || Date.parse(a.deliverAt ?? "") > Date.now())
                  )
                    open(a);
                  else {
                    setRead(a);
                    if (a.recipientId === snap.me && !a.openedAt)
                      void h.run(() => openLetter({ id: a.id }));
                  }
                }}
              />
            ))}
          </Sheet>
        )}
        {!rows.length ? (
          <Empty
            icon="envelope"
            title={snap.members.length === 2 ? phrase(lang, "emptyLetters") : t("inviteBody")}
          />
        ) : null}
      </Page>
      {f.element}
    </>
  );
}
