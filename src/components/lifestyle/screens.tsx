import {stockholmTime,stockholmParts} from "@/lib/lifestyle/stockholm";
import { MediaControl, PrivatePhoto } from "./media";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Mail,
  Link2,
  Utensils,
  Heart,
  BookOpen,
  CalendarDays,
  ListChecks,
  Users,
  Folder,
  Settings,
  Bell,
  Download,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useHousehold } from "@/lib/household/store";
import { useLifestyle } from "@/lib/lifestyle/store";
import { phrase, type Word } from "@/lib/lifestyle/i18n";
import { operation } from "@/lib/household/api";
import { RecipeInput, titleOf, type RecipeType } from "@/lib/lifestyle/schema";
import { scaleIngredients, eventICS, csvEscape } from "@/lib/lifestyle/logic";
import { today, startOfWeek, addDays } from "@/lib/household/time";
import { formatDay } from "@/lib/household/i18n";
import { HouseholdForm, type FormSpec } from "@/components/household-form";
import { Panel, Empty, Heading } from "../household/common";
function useProduct() {
  const h = useHousehold(),
    l = useLifestyle();
  const [spec, setSpec] = useState<FormSpec | null>(null);
  const save = async (name: string, input: Record<string, unknown>) => {
    if (await h.run(name, input)) {
      await l.refresh();
      return true;
    }
    return false;
  };
  return {
    ...h,
    ...l,
    setSpec,
    save,
    form: spec ? <HouseholdForm spec={spec} close={() => setSpec(null)} /> : null,
  };
}
export function MoreScreen() {
  const { lang, t } = useHousehold();
  const sections = [
    { to: "/letters", label: phrase(lang, "letters"), icon: Mail },
    { to: "/family", label: t("importantDates"), icon: CalendarDays },
    { to: "/saved-links", label: phrase(lang, "links"), icon: Link2 },
    { to: "/tasks", label: t("tasks"), icon: ListChecks },
    { to: "/family", label: t("family"), icon: Users },
    { to: "/documents", label: t("documents"), icon: Folder },
    { to: "/notifications", label: phrase(lang, "notifications"), icon: Bell },
    { to: "/settings", label: t("settings"), icon: Settings },
  ] as const;
  return (
    <>
      <Heading title={phrase(lang, "more")} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((a) => (
          <Link
            key={a.label}
            to={a.to}
            className="flex min-h-24 items-center gap-4 rounded-2xl bg-card px-6 shadow-xs hover:bg-secondary"
          >
            <a.icon size={24} className="text-primary" />
            <span className="flex-1 font-display text-xl">{a.label}</span>
            <ArrowRight size={17} />
          </Link>
        ))}
      </div>
      <ExportTools />
    </>
  );
}
export function LinksScreen() {
  const p = useProduct();
  const { lang, t } = p;
  const open = (row: Record<string, unknown> = {}) =>
    p.setSpec({
      title: phrase(lang, "newLink"),
      initial: row,
      fields: [
        { key: "title", label: t("name"), required: true },
        { key: "url", label: "URL", required: true },
        { key: "category", label: t("category") },
        { key: "note", label: t("note"), type: "multiline" },
      ],
      save: (v) =>
        p.save(row["id"] ? "updateSavedLink" : "createSavedLink", {
          ...v,
          ...(row["id"] ? { id: row["id"] } : {}),
        }),
      ...(row["id"] ? { remove: () => p.save("deleteSavedLink", { id: row["id"] }) } : {}),
    });
  return (
    <>
      <Heading title={phrase(lang, "links")} action={() => open()} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {p.data?.links.map((a) => (
          <section key={a.id} className="rounded-2xl bg-card p-6">
            <Link2 size={25} className="mb-5 text-primary" />
            <h2 className="font-display text-xl">{a.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{a.note}</p>
            <p className="mt-3 truncate text-xs text-muted-foreground">{new URL(a.url).hostname}</p>
            <div className="mt-5 flex gap-2">
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm text-primary-foreground"
              >
                {t("open")}
              </a>
              <Button variant="ghost" onClick={() => open(a)}>
                {t("edit")}
              </Button>
            </div>
          </section>
        ))}
      </div>
      {!p.data?.links.length ? (
        <Empty
          text={phrase(lang, "emptyLinks")}
          label={phrase(lang, "newLink")}
          onAdd={() => open()}
        />
      ) : null}
      {p.form}
    </>
  );
}
export function LettersScreen() {
  const p = useProduct();
  const { lang, t, snap } = p;
  const [view, setView] = useState("received"),
    [reading, setReading] = useState<string | null>(null);
  if (!snap) return null;
  const open = (row: Record<string, unknown> = {}) =>
    p.setSpec({
      title: phrase(lang, "write"),
      initial: {
        ...row,
        recipientId: row["recipientId"] ?? snap.members.find((m) => m.userId !== snap.me)?.userId,
        status: row["status"] ?? "draft",
        deliverDate: row["deliverAt"] ? stockholmParts(String(row["deliverAt"])).day : today(),
        deliverTime: row["deliverAt"] ? stockholmParts(String(row["deliverAt"])).clock : "09:00",
      },
      fields: [
        {
          key: "recipientId",
          label: t("members"),
          type: "select",
          required: true,
          options: snap.members
            .filter((m) => m.userId !== snap.me)
            .map((m) => ({ value: m.userId, label: m.displayName })),
        },
        { key: "title", label: t("title"), required: true },
        { key: "body", label: t("note"), type: "multiline", required: true },
        {
          key: "stationery",
          label: t("theme"),
          type: "select",
          options: ["ivory", "sage", "rose", "sand"].map((s) => ({ value: s, label: s })),
        },
        {
          key: "status",
          label: t("kind"),
          type: "select",
          options: (["draft", "sent"] as const).map((s) => ({ value: s, label: phrase(lang, s) })),
        },
        { key: "deliverDate", label: t("date"), type: "date" },
        { key: "deliverTime", label: t("starts"), type: "time" },
      ],
      extra: row["id"] ? <MediaControl kind="letter" parentId={String(row["id"])} /> : undefined,
      save: (v) =>
        p.save(row["id"] ? "updateLetter" : "createLetter", {
          recipientId: v["recipientId"],
          title: v["title"],
          body: v["body"],
          stationery: v["stationery"] || "ivory",
          status: v["status"] || "draft",
          deliverAt:
            v["status"] === "sent"
              ? stockholmTime(String(v["deliverDate"]),String(v["deliverTime"]||"09:00"))
              : null,
          ...(row["id"] ? { id: row["id"] } : {}),
        }),
      ...(row["id"] ? { remove: () => p.save("deleteLetter", { id: row["id"] }) } : {}),
    });
  const rows =
    p.data?.letters.filter((a) =>
      view === "received"
        ? a.recipientId === snap.me
        : view === "draft"
          ? a.senderId === snap.me && a.status === "draft"
          : view === "scheduled"
            ? a.senderId === snap.me &&
              a.status === "sent" &&
              Date.parse(a.deliverAt ?? "") > Date.now()
            : a.senderId === snap.me &&
              a.status === "sent" &&
              Date.parse(a.deliverAt ?? "") <= Date.now(),
    ) ?? [];
  const read = p.data?.letters.find((a) => a.id === reading);
  return (
    <>
      <Heading title={phrase(lang, "letters")}>
        <Button className="rounded-full" onClick={() => open()} disabled={snap.members.length < 2}>
          <Plus size={16} />
          {phrase(lang, "write")}
        </Button>
      </Heading>
      {snap.members.length < 2 ? (
        <p className="mb-5 text-sm text-muted-foreground">{t("inviteBody")}</p>
      ) : null}
      <div className="mb-6 flex flex-wrap gap-2">
        {(["received", "sent", "draft", "scheduled"] as const).map((k) => (
          <Button
            key={k}
            variant={view === k ? "default" : "secondary"}
            className="rounded-full"
            onClick={() => setView(k)}
          >
            {phrase(lang, k)}
          </Button>
        ))}
      </div>
      {read ? (
        <article
          className={
            "mx-auto max-w-2xl rounded-3xl p-8 shadow-sm " +
            (read.stationery === "rose"
              ? "bg-rose/20"
              : read.stationery === "sage"
                ? "bg-sage/25"
                : "bg-card")
          }
        >
          <Button variant="ghost" onClick={() => setReading(null)}>
            {t("cancel")}
          </Button>
          <Mail size={28} className="my-6 text-primary" />
          <h2 className="font-display text-3xl">{read.title}</h2>
          <p className="mt-6 whitespace-pre-wrap text-base leading-8">{read.body}</p>
          <MediaControl kind="letter" parentId={read.id} />
          <p className="mt-8 text-sm text-muted-foreground">
            {snap.members.find((a) => a.userId === read.senderId)?.displayName}
          </p>
        </article>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                if (
                  a.senderId === snap.me &&
                  (a.status === "draft" || Date.parse(a.deliverAt ?? "") > Date.now())
                )
                  open(a);
                else {
                  setReading(a.id);
                  if (a.recipientId === snap.me && !a.openedAt)
                    void p.save("openLetter", { id: a.id });
                }
              }}
              className="relative min-h-44 overflow-hidden rounded-2xl bg-sand/25 p-6 text-left shadow-xs"
            >
              <div className="absolute inset-x-0 top-0 h-16 border-b border-border/40 bg-card/50 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
              <Mail size={24} className="relative mb-7 text-primary" />
              <h2 className="font-display text-xl">{a.title}</h2>
              <p className="mt-2 text-xs text-muted-foreground">
                {
                  snap.members.find(
                    (m) => m.userId === (a.senderId === snap.me ? a.recipientId : a.senderId),
                  )?.displayName
                }
              </p>
              {!a.openedAt && a.recipientId === snap.me ? (
                <span className="absolute right-6 top-7 h-2 w-2 rounded-full bg-rose" />
              ) : null}
            </button>
          ))}
        </div>
      )}
      {!rows.length && !read ? <Empty text={phrase(lang, "emptyLetters")} /> : null}
      {p.form}
    </>
  );
}
export function NotificationsScreen() {
  const p = useProduct();
  const { lang, t } = p;
  return (
    <>
      <Heading title={phrase(lang, "notifications")} />
      <Panel title={phrase(lang, "notifications")}>
        {p.data?.notifications.map((a) => (
          <button
            key={a.id}
            onClick={() => void p.save("readNotification", { id: a.id })}
            className={
              "flex min-h-20 w-full items-center gap-4 px-6 text-left " +
              (!a.readAt ? "bg-secondary/40" : "")
            }
          >
            <Bell size={20} />
            <div>
              <p className="text-sm font-medium">
                {a.kind === "letter" ? phrase(lang, "letters") : a.title}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDay(lang, a.availableAt.slice(0, 10))}
              </p>
            </div>
            {!a.readAt ? <span className="ml-auto h-2 w-2 rounded-full bg-rose" /> : null}
          </button>
        ))}
        {!p.data?.notifications.length ? <Empty text={phrase(lang, "emptyNotifications")} /> : null}
      </Panel>
    </>
  );
}
export function KitchenScreen() {
  const p = useProduct();
  const { lang, t } = p;
  const [tab, setTab] = useState<Word>("recipes"),
    [recipes, setRecipes] = useState<RecipeType[]>([]),
    [q, setQ] = useState(""),
    [detail, setDetail] = useState<RecipeType | null>(null),
    [servings, setServings] = useState(2),
    [error, setError] = useState(false),
    [page, setPage] = useState(0),
    [more, setMore] = useState(false),
    [week, setWeek] = useState(startOfWeek(today()));
  const load = async () => {
    try {
      const r = await operation<{ rows: RecipeType[]; hasMore: boolean }>("listRecipes", {
        page,
        query: q,
      });
      setRecipes(r.rows);
      setMore(r.hasMore);
      setError(false);
    } catch {
      setError(true);
    }
  };
  useEffect(() => {
    void load();
  }, [page, q, p.snap]);
  const openRecipe = (r?: RecipeType) =>
    p.setSpec({
      title: phrase(lang, "newRecipe"),
      initial: r
        ? {
            ...r,
            ingredientText: r.ingredients
              .map((i) => `${i.quantity}|${i.unit}|${i.name}`)
              .join("\n"),
            stepText: r.steps.map((s) => s.text).join("\n"),
          }
        : { servings: 2, cuisine: "personal", category: "main", difficulty: "medium" },
      fields: [
        { key: "title", label: t("title"), required: true },
        { key: "titleKa", label: "ქართული" },
        { key: "titleSv", label: "Svenska" },
        { key: "description", label: t("note"), type: "multiline" },
        { key: "servings", label: phrase(lang, "servings"), type: "number", required: true },
        { key: "prepMinutes", label: t("starts"), type: "number" },
        { key: "cookMinutes", label: phrase(lang, "cook"), type: "number" },
        { key: "cuisine", label: "Cuisine" },
        { key: "category", label: t("category") },
        {
          key: "difficulty",
          label: "Difficulty",
          type: "select",
          options: ["easy", "medium", "advanced"].map((a) => ({ value: a, label: a })),
        },
        { key: "vegetarian", label: "Vegetarian", type: "toggle" },
        { key: "fasting", label: "Fasting", type: "toggle" },
        {
          key: "ingredientText",
          label: phrase(lang, "ingredients") + " (quantity | unit | name)",
          type: "multiline",
          required: true,
        },
        {
          key: "stepText",
          label: phrase(lang, "steps") + " (one step per line)",
          type: "multiline",
          required: true,
        },
        { key: "sourceUrl", label: phrase(lang, "source") + " URL" },
        { key: "allergens", label: "Allergens" },
      ],
      save: async (v) => {
        const { ingredientText, stepText, ...rest } = v;
        const parsed = RecipeInput.safeParse({
          ...rest,
          ingredients: String(ingredientText)
            .split("\n")
            .filter(Boolean)
            .map((line) => {
              const [quantity, unit, ...name] = line.split("|");
              return {
                quantity: Number(quantity),
                unit: unit?.trim() ?? "",
                name: name.join("|").trim(),
              };
            }),
          steps: String(stepText)
            .split("\n")
            .filter(Boolean)
            .map((text) => ({ text })),
          verification: "personal",
        });
        if (!parsed.success) return false;
        const ok = await p.save(r ? "updateRecipe" : "createRecipe", {
          ...parsed.data,
          ...(r ? { id: r.id } : {}),
        });
        if (ok) {
          setDetail(null);
          await load();
        }
        return ok;
      },
      ...(r
        ? {
            remove: async () => {
              const ok = await p.save("deleteRecipe", { id: r.id });
              if (ok) {
                setDetail(null);
                await load();
              }
              return ok;
            },
          }
        : {}),
    });
  const plan = (onDate = today(), slot = "dinner", r?: RecipeType) =>
    p.setSpec({
      title: phrase(lang, "planMeal"),
      initial: {
        onDate,
        slot,
        recipeId: r?.id ?? null,
        title: r?.title ?? "",
        servings: r?.servings ?? 2,
      },
      fields: [
        { key: "onDate", label: t("date"), type: "date", required: true },
        {
          key: "slot",
          label: t("kind"),
          type: "select",
          required: true,
          options: (["breakfast", "lunch", "dinner", "dessert"] as const).map((a) => ({
            value: a,
            label: phrase(lang, a),
          })),
        },
        {
          key: "recipeId",
          label: phrase(lang, "recipes"),
          type: "select",
          nullable: true,
          options: recipes.map((a) => ({ value: a.id, label: titleOf(a, lang) })),
        },
        { key: "title", label: t("title") },
        { key: "servings", label: phrase(lang, "servings"), type: "number", required: true },
      ],
      save: (v) => p.save("createMeal", v),
    });
  const selected = recipes.filter(
    (a) =>
      !a.archived &&
      (tab === "favorites"
        ? p.data?.feedback.some((f) => f.recipeId === a.id && f.favorite)
        : tab === "personal"
          ? a.verification === "personal"
          : true),
  );
  return (
    <>
      <Heading title={phrase(lang, "kitchen")}>
        <Button variant="outline" className="rounded-full" onClick={() => plan()}>
          {phrase(lang, "planMeal")}
        </Button>
        <Button className="rounded-full" onClick={() => openRecipe()}>
          <Plus size={16} />
          {phrase(lang, "newRecipe")}
        </Button>
      </Heading>
      <div className="mb-6 flex flex-wrap gap-2">
        {(["recipes", "meals", "favorites", "personal", "dictionary", "history"] as Word[]).map(
          (a) => (
            <Button
              key={a}
              className="rounded-full"
              variant={tab === a ? "default" : "secondary"}
              onClick={() => {
                setDetail(null);
                setTab(a);
              }}
            >
              {phrase(lang, a)}
            </Button>
          ),
        )}
      </div>
      {detail ? (
        <RecipeDetail
          recipe={detail}
          servings={servings}
          change={setServings}
          back={() => setDetail(null)}
          edit={() => openRecipe(detail)}
          plan={() => plan(today(), "dinner", detail)}
        />
      ) : tab === "meals" ? (
        <>
          <div className="mb-5 flex items-center gap-3">
            <Button variant="ghost" onClick={() => setWeek(addDays(week, -7))}>
              ←
            </Button>
            <span>
              {formatDay(lang, week)} — {formatDay(lang, addDays(week, 6))}
            </span>
            <Button variant="ghost" onClick={() => setWeek(addDays(week, 7))}>
              →
            </Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 7 }, (_, i) => addDays(week, i)).map((day) => (
              <section key={day} className="rounded-2xl bg-card p-5">
                <h3 className="mb-4 font-display text-lg">{formatDay(lang, day)}</h3>
                {(["breakfast", "lunch", "dinner", "dessert"] as const).map((slot) => (
                  <div key={slot} className="mb-4">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {phrase(lang, slot)}
                    </p>
                    {p.data?.meals
                      .filter((a) => a.onDate === day && a.slot === slot)
                      .map((a) => (
                        <div key={a.id} className="mt-2 flex items-center gap-2 text-sm">
                          <span className="flex-1">
                            {a.title || recipes.find((r) => r.id === a.recipeId)?.title}
                          </span>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={t("delete")}
                            onClick={() => void p.save("deleteMeal", { id: a.id })}
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-1"
                      onClick={() => plan(day, slot)}
                    >
                      <Plus size={13} />
                      {t("add")}
                    </Button>
                  </div>
                ))}
              </section>
            ))}
          </div>
        </>
      ) : tab === "dictionary" ? (
        <DictionaryScreen />
      ) : tab === "history" ? (
        <Panel title={phrase(lang, "history")}>
          {p.data?.cooking.map((a) => (
            <div key={a.id} className="flex items-center justify-between px-6 py-5">
              <div>
                <p>{a.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {a.completedAt ? phrase(lang, "done") : phrase(lang, "cook")}
                </p>
              </div>
              <span>{a.rating ? "★".repeat(a.rating) : ""}</span>
            </div>
          ))}
          {!p.data?.cooking.length ? <Empty text={phrase(lang, "noMeal")} /> : null}
        </Panel>
      ) : (
        <>
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder={t("search")}
            aria-label={t("search")}
            className="mb-5 max-w-md"
          />
          {error ? <Button onClick={() => void load()}>{t("retry")}</Button> : null}
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {selected.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setDetail(r);
                  setServings(r.servings);
                }}
                className="overflow-hidden rounded-2xl bg-card text-left shadow-xs"
              >
                <div className="flex h-36 items-center justify-center bg-sage/20">
                  {p.data?.attachments.find(
                    (a) => a.parentKind === "recipe" && a.parentId === r.id,
                  ) ? (
                    <PrivatePhoto
                      id={
                        p.data.attachments.find(
                          (a) => a.parentKind === "recipe" && a.parentId === r.id,
                        )!.id
                      }
                      className="h-36 w-full object-cover"
                    />
                  ) : (
                    <Utensils size={38} className="text-primary" />
                  )}
                </div>
                <div className="p-5">
                  <p className="mb-2 text-[10px] uppercase tracking-[.15em] text-muted-foreground">
                    {r.cuisine} · {r.prepMinutes + r.cookMinutes} min
                  </p>
                  <h2 className="font-display text-2xl">{titleOf(r, lang)}</h2>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {r.description}
                  </p>
                  <p className="mt-4 text-xs text-primary">
                    {r.verification === "personal"
                      ? phrase(lang, "personal")
                      : phrase(lang, "verified")}
                  </p>
                </div>
              </button>
            ))}
          </div>
          {!selected.length && !error ? (
            <div className="rounded-3xl bg-sage/20 px-8 py-14 text-center">
              <BookOpen size={38} className="mx-auto mb-5 text-primary" />
              <h2 className="font-display text-3xl">{phrase(lang, "awaiting")}</h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground">
                {phrase(lang, "awaitingBody")}
              </p>
              <Button className="mt-6 rounded-full" onClick={() => openRecipe()}>
                {phrase(lang, "newRecipe")}
              </Button>
            </div>
          ) : null}
          <div className="mt-5 flex gap-2">
            <Button variant="ghost" disabled={!page} onClick={() => setPage(page - 1)}>
              {t("cancel")}
            </Button>
            <Button variant="ghost" disabled={!more} onClick={() => setPage(page + 1)}>
              {t("continue")}
            </Button>
          </div>
          <RecipeImport reload={load} />
        </>
      )}
      {p.form}
    </>
  );
}
function RecipeDetail({
  recipe,
  servings,
  change,
  back,
  edit,
  plan,
}: {
  recipe: RecipeType;
  servings: number;
  change: (n: number) => void;
  back: () => void;
  edit: () => void;
  plan: () => void;
}) {
  const p = useProduct();
  const { lang, t, snap } = p;
  const [cooking, setCooking] = useState(false),
    [step, setStep] = useState(0);
  const ingredients = scaleIngredients(recipe, servings);
  const fav = p.data?.feedback.find((f) => f.recipeId === recipe.id);
  const add = () =>
    p.setSpec({
      title: t("addItem"),
      initial: { listId: snap?.lists[0]?.id },
      fields: [
        {
          key: "listId",
          label: t("shopping"),
          type: "select",
          required: true,
          options:
            snap?.lists.map((a) => ({
              value: a.id,
              label: a.name || a.systemKey || t("shopping"),
            })) ?? [],
        },
      ],
      extra: (
        <ul className="text-sm">
          {ingredients.map((a, i) => (
            <li key={i} className="py-1">
              {a.quantity} {a.unit} {a.name}
            </li>
          ))}
        </ul>
      ),
      save: async (v) => {
        for (const a of ingredients)
          if (
            !a.optional &&
            !(await p.save("createShoppingItem", {
              name:
                lang === "sv" ? a.nameSv || a.name : lang === "ka" ? a.nameKa || a.name : a.name,
              listId: v["listId"],
              quantity: a.quantity || 1,
              unit: a.unit,
              category: "other",
              priceMinor: null,
            }))
          )
            return false;
        return true;
      },
    });
  return (
    <article className="mx-auto max-w-4xl">
      <Button variant="ghost" onClick={back}>
        {t("cancel")}
      </Button>
      <div className="mt-4 rounded-3xl bg-card p-7 sm:p-10">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {recipe.cuisine} · {recipe.prepMinutes + recipe.cookMinutes} min · {recipe.difficulty}
        </p>
        <h2 className="mt-4 font-display text-4xl">{titleOf(recipe, lang)}</h2>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">{recipe.description}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              void p.save("saveRecipeFeedback", {
                recipeId: recipe.id,
                favorite: !fav?.favorite,
                rating: fav?.rating ?? null,
                note: fav?.note ?? "",
              })
            }
          >
            <Heart size={16} fill={fav?.favorite ? "currentColor" : "none"} />
            {phrase(lang, "favorites")}
          </Button>
          <Button variant="outline" onClick={edit}>
            {t("edit")}
          </Button>
          <Button variant="outline" onClick={plan}>
            {phrase(lang, "planMeal")}
          </Button>
          <Button onClick={() => setCooking(true)}>{phrase(lang, "cook")}</Button>
        </div>
        <MediaControl kind="recipe" parentId={recipe.id} />
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-2xl">{phrase(lang, "ingredients")}</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={servings <= 1}
                  onClick={() => change(servings - 1)}
                >
                  −
                </Button>
                <span>{servings}</span>
                <Button variant="ghost" size="icon" onClick={() => change(servings + 1)}>
                  +
                </Button>
              </div>
            </div>
            {ingredients.map((a, i) => (
              <label key={i} className="mb-3 flex min-h-11 items-center gap-3 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-primary" />
                <span>
                  {a.quantity} {a.unit}{" "}
                  {lang === "sv" ? a.nameSv || a.name : lang === "ka" ? a.nameKa || a.name : a.name}
                </span>
              </label>
            ))}
            <Button variant="secondary" className="mt-4 rounded-full" onClick={add}>
              <ShoppingBasketIcon />
              {t("addItem")}
            </Button>
          </section>
          <section>
            <h3 className="mb-5 font-display text-2xl">{phrase(lang, "steps")}</h3>
            {recipe.steps.map((a, i) => (
              <p key={i} className="mb-5 text-sm leading-7">
                <span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-secondary">
                  {i + 1}
                </span>
                {a.text}
              </p>
            ))}
          </section>
        </div>
        {recipe.sourceUrl ? (
          <a
            href={recipe.sourceUrl}
            rel="noopener noreferrer"
            target="_blank"
            className="mt-8 block text-sm text-primary"
          >
            {phrase(lang, "source")}: {recipe.sourceName || recipe.sourceUrl}
          </a>
        ) : null}
        {recipe.allergens ? (
          <p className="mt-5 text-xs text-muted-foreground">
            Allergens: {recipe.allergens}. Check each ingredient's label.
          </p>
        ) : null}
      </div>
      {cooking ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-5">
          <section className="w-full max-w-2xl rounded-3xl bg-card p-8">
            <p className="text-sm text-muted-foreground">
              {step + 1} / {recipe.steps.length}
            </p>
            <h2 className="mt-3 font-display text-2xl">{titleOf(recipe, lang)}</h2>
            <p className="my-8 text-lg leading-8">{recipe.steps[step]?.text}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={!step} onClick={() => setStep(step - 1)}>
                {t("cancel")}
              </Button>
              {step < recipe.steps.length - 1 ? (
                <Button onClick={() => setStep(step + 1)}>{t("continue")}</Button>
              ) : (
                <Button
                  onClick={async () => {
                    if (
                      await p.save("createCooking", {
                        recipeId: recipe.id,
                        title: recipe.title,
                        step,
                        completedAt: new Date().toISOString(),
                      })
                    )
                      setCooking(false);
                  }}
                >
                  {phrase(lang, "done")}
                </Button>
              )}
              <Button variant="ghost" onClick={() => setCooking(false)}>
                {t("close")}
              </Button>
            </div>
          </section>
        </div>
      ) : null}
      {p.form}
    </article>
  );
}
function ShoppingBasketIcon() {
  return <Plus size={15} />;
}
function DictionaryScreen() {
  const p = useProduct();
  const { lang, t } = p;
  const [rows, setRows] = useState<Record<string, unknown>[]>([]),
    [q, setQ] = useState("");
  const load = async () => {
    const r = await operation<{ rows: Record<string, unknown>[] }>("listIngredients", { query: q });
    setRows(r.rows);
  };
  useEffect(() => {
    void load();
  }, [q]);
  const open = () =>
    p.setSpec({
      title: phrase(lang, "ingredients"),
      initial: {},
      fields: [
        { key: "name", label: "English", required: true },
        { key: "nameKa", label: "ქართული" },
        { key: "nameSv", label: "Svenska" },
        { key: "aliases", label: "Aliases" },
        { key: "substitute", label: "Swedish substitute", type: "multiline" },
        { key: "source", label: phrase(lang, "source") },
      ],
      save: async (v) => {
        const ok = await p.save("createIngredient", v);
        if (ok) await load();
        return ok;
      },
    });
  return (
    <>
      <div className="mb-5 flex gap-3">
        <Input value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("search")} />
        <Button onClick={open}>{t("add")}</Button>
      </div>
      <Panel title={phrase(lang, "dictionary")}>
        {rows.map((a) => (
          <div key={String(a["id"])} className="px-6 py-5">
            <p className="font-medium">
              {String(a["nameKa"] || a["name"])} → {String(a["nameSv"] || a["name"])}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{String(a["substitute"])}</p>
            <Button
              variant="ghost"
              onClick={() => void navigator.clipboard.writeText(String(a["nameSv"] || a["name"]))}
            >
              {t("save")}
            </Button>
          </div>
        ))}
        {!rows.length ? <Empty text={phrase(lang, "awaiting")} /> : null}
      </Panel>
      {p.form}
    </>
  );
}
function RecipeImport({ reload }: { reload: () => Promise<void> }) {
  const { lang, t, run } = useHousehold();
  const [text, setText] = useState(""),
    [message, setMessage] = useState(""),
    [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const preview = () => {
    try {
      const raw = JSON.parse(text);
      if (!Array.isArray(raw) || raw.length > 500) throw new Error();
      const parsed = raw.map((a) => RecipeInput.safeParse(a));
      const errors = parsed.flatMap((a, i) =>
        a.success
          ? []
          : [
              `Row ${i + 1}: ${a.error.issues.map((b) => b.path.join(".") + " " + b.message).join("; ")}`,
            ],
      );
      if (errors.length) {
        setMessage(errors.join("\n"));
        setRows([]);
      } else {
        setRows(parsed.flatMap((a) => (a.success ? [a.data] : [])));
        setMessage(`${parsed.length} recipes ready to review`);
      }
    } catch {
      setMessage("Choose a JSON array of up to 500 recipes.");
      setRows([]);
    }
  };
  return (
    <details className="mt-6 rounded-2xl bg-card p-6">
      <summary className="cursor-pointer text-sm font-medium">{phrase(lang, "import")}</summary>
      <p className="my-4 text-sm text-muted-foreground">
        JSON array: title, servings, ingredients [{"{name, quantity, unit}"}], steps [
        {"{text, minutes}"}]. Reviewed entries require sourceUrl, sourceName, verification and
        verifiedOn. Personal content stays personal.
      </p>
      <input
        type="file"
        accept="application/json,.json"
        aria-label={t("chooseFile")}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setText(await f.text());
        }}
      />
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setRows([]);
        }}
        aria-label={phrase(lang, "import")}
        className="my-4 min-h-28 w-full rounded-xl border border-input bg-background p-3 text-sm"
      />
      <Button variant="outline" onClick={preview}>
        {phrase(lang, "review")}
      </Button>
      <p className="my-3 whitespace-pre-wrap text-xs text-muted-foreground">{message}</p>
      {rows.length ? (
        <Button
          onClick={async () => {
            let count = 0;
            for (const r of rows) {
              if (!(await run("createRecipe", r))) {
                setMessage(`${count} saved; remaining import stopped.`);
                await reload();
                return;
              }
              count++;
            }
            setMessage(`${count} recipes imported.`);
            setRows([]);
            setText("");
            await reload();
          }}
        >
          {phrase(lang, "import")} ({rows.length})
        </Button>
      ) : null}
      <Button
        variant="ghost"
        onClick={() =>
          downloadText(
            JSON.stringify(
              [
                {
                  title: "",
                  servings: 2,
                  ingredients: [{ name: "", quantity: 1, unit: "g" }],
                  steps: [{ text: "", minutes: 0 }],
                  verification: "unreviewed",
                  sourceUrl: "",
                  sourceName: "",
                },
              ],
              null,
              2,
            ),
            "ourhome-recipe-template.json",
            "application/json",
          )
        }
      >
        Template
      </Button>
    </details>
  );
}
export function downloadText(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function ExportTools() {
  const { snap, lang } = useHousehold();
  const l = useLifestyle();
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="mt-8 rounded-2xl bg-card p-6">
      <h2 className="font-display text-xl">{phrase(lang, "export")}</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        This export contains private household information. Store it somewhere safe. It excludes
        your partner's personal events and unreleased incoming letters.
      </p>
      {confirm ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            onClick={() => {
              const { accounts, categories, recurring, bills, goals, ...household } = snap!;
              downloadText(
                JSON.stringify(
                  { exportedAt: new Date().toISOString(), household, lifestyle: l.data },
                  null,
                  2,
                ),
                "ourhome-data.json",
                "application/json",
              );
              setConfirm(false);
            }}
          >
            JSON
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadText(
                [
                  "name,quantity,unit,purchased",
                  ...(snap?.items ?? []).map((a) =>
                    [a.name, a.quantity, a.unit, a.checkedAt].map(csvEscape).join(","),
                  ),
                ].join("\r\n"),
                "ourhome-shopping.csv",
                "text/csv",
              )
            }
          >
            Shopping CSV
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadText(eventICS(snap?.events ?? []), "ourhome-calendar.ics", "text/calendar")
            }
          >
            Calendar ICS
          </Button>
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button variant="outline" className="mt-4" onClick={() => setConfirm(true)}>
          <Download size={16} />
          {phrase(lang, "export")}
        </Button>
      )}
    </section>
  );
}
