import { useState, useEffect } from "react";
import {
  Plus,
  ShoppingBasket,
  Share2,
  Check,
  ArrowLeftRight,
  Archive,
  Copy,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useHousehold, listName } from "@/lib/household/store";
import { useLifestyle } from "@/lib/lifestyle/store";
import { phrase } from "@/lib/lifestyle/i18n";
import {
  enqueueShopping,
  flushShopping,
  readOutbox,
  writeOutbox,
  applyOutbox,
} from "@/lib/lifestyle/offline";
import { MediaControl, PrivatePhoto } from "./media";
import { HouseholdForm, type FormSpec } from "@/components/household-form";
import { editor } from "../household/editor";
import { Heading, Panel, Empty } from "../household/common";
import { operation } from "@/lib/household/api";
export function ShoppingScreen() {
  const h = useHousehold(),
    l = useLifestyle();
  const { snap, t, lang } = h;
  const [listId, setList] = useState(""),
    [name, setName] = useState(""),
    [q, setQ] = useState(""),
    [mode, setMode] = useState(false),
    [tick, setTick] = useState(0),
    [spec, setSpec] = useState<FormSpec | null>(null),
    [local, setLocal] = useState<typeof snap>(null);
  useEffect(() => {
    const changed = () => setTick((n) => n + 1);
    window.addEventListener("ourhome-outbox", changed);
    return () => window.removeEventListener("ourhome-outbox", changed);
  }, []);
  useEffect(() => {
    setLocal(snap ? applyOutbox(snap) : null);
  }, [snap, tick]);
  if (!snap || !local) return null;
  const lists = local.lists.filter((a) => !a.archived);
  const list = lists.find((a) => a.id === listId) ?? lists[0];
  const items = local.items
    .filter(
      (a) =>
        a.listId === list?.id &&
        [a.name, a.nameKa, a.nameSv].join(" ").toLowerCase().includes(q.toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(!!a.checkedAt) - Number(!!b.checkedAt) || (a.position ?? 0) - (b.position ?? 0),
    );
  const out = readOutbox(snap.me);
  const send = async (
    action: "create" | "update" | "delete",
    id: string,
    payload: Record<string, unknown>,
    revision = 0,
  ) => {
    enqueueShopping(snap.me, { itemId: id, action, payload, revision });
    setLocal((s) => (s ? applyOutbox(s) : s));
    await flushShopping(snap.me);
    await h.refresh();
  };
  const add = async () => {
    if (!name.trim() || !list) return;
    const value = name.trim();
    setName("");
    await send("create", crypto.randomUUID(), {
      name: value,
      listId: list.id,
      quantity: 1,
      category: "other",
    });
  };
  const toggle = (it: (typeof items)[number]) => {
    void send("update", it.id, { checked: !it.checkedAt }, it.revision ?? 0);
    toast(t("saved"), {
      action: {
        label: t("undo"),
        onClick: () => {
          const current = local.items.find((a) => a.id === it.id);
          void send(
            "update",
            it.id,
            { checked: !!it.checkedAt },
            (current?.revision ?? it.revision ?? 0) + 1,
          );
        },
      },
    });
  };
  const edit = (it: (typeof items)[number]) =>
    setSpec({
      title: t("editItem"),
      initial: it,
      fields: [
        { key: "name", label: t("name"), required: true },
        { key: "nameKa", label: "ქართული" },
        { key: "nameSv", label: "Svenska" },
        { key: "quantity", label: t("quantity"), type: "number", required: true },
        { key: "unit", label: lang === "sv" ? "Enhet" : lang === "ka" ? "ერთეული" : "Unit" },
        { key: "note", label: t("note"), type: "multiline" },
        {
          key: "listId",
          label: t("shopping"),
          type: "select",
          options: lists.map((a) => ({ value: a.id, label: listName(t, a) })),
        },
      ],
      extra: <MediaControl kind="shopping" parentId={it.id} />,
      save: async (v) => {
        await send("update", it.id, v, it.revision ?? 0);
        return !readOutbox(snap.me).some((a) => a.itemId === it.id && a.conflict);
      },
      remove: async () => {
        await send("delete", it.id, {}, it.revision ?? 0);
        return true;
      },
    });
  const share = () => {
    const text =
      (list ? listName(t, list) : t("shopping")) +
      "\n" +
      items
        .map(
          (a) =>
            `${a.checkedAt ? "✓" : "□"} ${a.quantity} ${a.unit ?? ""} ${lang === "sv" ? a.nameSv || a.name : lang === "ka" ? a.nameKa || a.name : a.name}`,
        )
        .join("\n");
    if (navigator.share)
      void navigator.share({ title: t("shopping"), text }).catch(() => undefined);
    else void navigator.clipboard.writeText(text).then(() => toast(t("saved")));
  };
  return (
    <>
      <Heading title={t("shopping")}>
        <Button variant="outline" className="rounded-full" onClick={() => setMode(!mode)}>
          <ShoppingBasket size={16} />
          {mode
            ? t("done")
            : lang === "sv"
              ? "Handla"
              : lang === "ka"
                ? "შოპინგის რეჟიმი"
                : "Shopping mode"}
        </Button>
        <Button variant="outline" size="icon" aria-label="Share list" onClick={share}>
          <Share2 size={17} />
        </Button>
        <Button onClick={() => setSpec(editor({ ...h, snap }, "ShoppingList"))}>
          <Plus size={16} />
          {t("newList")}
        </Button>
      </Heading>
      {out.length ? (
        <div className="mb-5 rounded-xl bg-sand/30 p-4 text-sm">
          {phrase(lang, "offline")} ({out.length})
          {out
            .filter((a) => a.conflict)
            .map((a) => (
              <div key={a.mutationId} className="mt-3">
                <p>A newer change exists. Keep your partner's version or review your edit.</p>
                <Button
                  variant="ghost"
                  onClick={() => {
                    writeOutbox(
                      snap.me,
                      readOutbox(snap.me).filter((b) => b.mutationId !== a.mutationId),
                    );
                    void h.refresh();
                  }}
                >
                  Keep latest
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSpec({
                      title: "Review your change",
                      initial: a.payload,
                      fields: [
                        { key: "name", label: t("name") },
                        { key: "quantity", label: t("quantity"), type: "number" },
                        { key: "note", label: t("note") },
                      ],
                      save: async (v) => {
                        writeOutbox(
                          snap.me,
                          readOutbox(snap.me).filter((b) => b.mutationId !== a.mutationId),
                        );
                        const current = snap.items.find((b) => b.id === a.itemId);
                        await send("update", a.itemId, v, current?.revision ?? 0);
                        return true;
                      },
                    });
                  }}
                >
                  Review edit
                </Button>
              </div>
            ))}
        </div>
      ) : null}
      <div className="mb-5 flex flex-wrap gap-2">
        {lists.map((a) => (
          <Button
            key={a.id}
            className="rounded-full"
            variant={list?.id === a.id ? "default" : "secondary"}
            onClick={() => setList(a.id)}
          >
            {listName(t, a)} · {local.items.filter((i) => i.listId === a.id && !i.checkedAt).length}
          </Button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
        className="mb-4 flex gap-2"
      >
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("addItem")}
          aria-label={t("addItem")}
          className="h-12 bg-card"
        />
        <Button className="h-12" disabled={!name.trim() || !list} aria-label={t("add")}>
          <Plus size={20} />
        </Button>
      </form>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("search")}
          aria-label={t("search")}
          className="max-w-sm"
        />
        {list ? (
          <>
            <Button
              variant="ghost"
              onClick={() =>
                setSpec(
                  editor({ ...h, snap }, "ShoppingList", { ...list, name: listName(t, list) }),
                )
              }
            >
              {t("editList")}
            </Button>
            <Button
              variant="ghost"
              aria-label="Duplicate list"
              onClick={async () => {
                const made = await operation<{ id: string }>("createShoppingList", {
                  name: listName(t, list) + " copy",
                });
                for (const it of items)
                  await send("create", crypto.randomUUID(), {
                    name: it.name,
                    quantity: it.quantity,
                    unit: it.unit ?? "",
                    category: it.category,
                    listId: made.id,
                  });
                setList(made.id);
              }}
            >
              <Copy size={16} />
            </Button>
            <Button
              variant="ghost"
              aria-label="Archive list"
              onClick={() => void h.run("updateShoppingList", { id: list.id, archived: true })}
            >
              <Archive size={16} />
            </Button>
          </>
        ) : null}
      </div>
      <Panel title={list ? listName(t, list) : t("shopping")}>
        {items.map((it) => (
          <div
            key={it.id}
            className={"flex items-center gap-3 px-5 " + (mode ? "min-h-24" : "min-h-18")}
          >
            <button
              onClick={() => toggle(it)}
              aria-label={`${t("bought")}: ${it.name}`}
              className={
                "flex min-h-11 min-w-11 items-center justify-center rounded-full " +
                (it.checkedAt ? "bg-primary text-primary-foreground" : "bg-secondary text-primary")
              }
            >
              <Check size={20} className={it.checkedAt ? "" : "opacity-25"} />
            </button>
            {l.data?.attachments.find(
              (a) => a.parentKind === "shopping" && a.parentId === it.id,
            ) ? (
              <PrivatePhoto
                id={
                  l.data.attachments.find(
                    (a) => a.parentKind === "shopping" && a.parentId === it.id,
                  )!.id
                }
                className="h-12 w-12 rounded-lg object-cover"
              />
            ) : null}
            <button className="min-h-14 flex-1 py-3 text-left" onClick={() => edit(it)}>
              <p
                className={
                  "font-medium " + (it.checkedAt ? "text-muted-foreground line-through" : "")
                }
              >
                {lang === "sv"
                  ? it.nameSv || it.name
                  : lang === "ka"
                    ? it.nameKa || it.name
                    : it.name}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {it.quantity} {it.unit} {it.note}
              </p>
              {it.purchasedBy ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {snap.members.find((a) => a.userId === it.purchasedBy)?.displayName}
                </p>
              ) : null}
            </button>
            <Button variant="ghost" aria-label="Move item" size="icon" onClick={() => edit(it)}>
              <ArrowLeftRight size={16} />
            </Button>
          </div>
        ))}
        {!items.length ? <Empty text={t("emptyList")} body={t("emptyListBody")} /> : null}
      </Panel>
      {items.some((a) => a.checkedAt) ? (
        <Button
          className="mt-4"
          variant="ghost"
          onClick={() => {
            if (window.confirm(t("confirmDeleteBody")))
              void (async () => {
                for (const a of items.filter((a) => a.checkedAt))
                  await send("delete", a.id, {}, a.revision ?? 0);
              })();
          }}
        >
          <Trash2 size={15} />
          {t("clearBought")}
        </Button>
      ) : null}
      <details className="mt-6 rounded-2xl bg-card p-5">
        <summary className="cursor-pointer text-sm">{phrase(lang, "history")}</summary>
        {l.data?.history.map((a) => (
          <div key={a.id} className="flex min-h-14 items-center justify-between text-sm">
            <span>
              {a.name} · {snap.members.find((m) => m.userId === a.purchasedBy)?.displayName}
            </span>
            <Button
              variant="ghost"
              onClick={() =>
                list &&
                void send("create", crypto.randomUUID(), {
                  listId: list.id,
                  name: a.name,
                  quantity: a.quantity,
                  unit: a.unit,
                  category: "other",
                })
              }
            >
              {t("add")}
            </Button>
          </div>
        ))}
      </details>
      {spec ? <HouseholdForm spec={spec} close={() => setSpec(null)} /> : null}
    </>
  );
}
