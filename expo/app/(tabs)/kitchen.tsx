import { useState, useEffect } from "react";
import { View, Text, Pressable, FlatList, KeyboardAvoidingView, Platform } from "react-native";
import {
  Page,
  Sheet,
  Row,
  Empty,
  IconButton,
  Chip,
  Display,
  Muted,
  PrimaryButton,
} from "@/components/app";
import { useHome } from "@/lib/store";
import { useLifestyle } from "@/lib/lifestyle";
import { useForm } from "@/components/form";
import { phrase } from "@/lib/lifestyle-i18n";
import {
  listRecipes,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  createMeal,
  deleteMeal,
  saveRecipeFeedback,
  createShoppingItem,
  createCooking,
  type ListRecipesOutput,
} from "@/lib/api.gen";
type R = ListRecipesOutput["rows"][number];
export default function Kitchen() {
  const h = useHome(),
    l = useLifestyle(),
    f = useForm();
  const { t, lang, snap } = h;
  const [rows, setRows] = useState<R[]>([]),
    [tab, setTab] = useState<"recipes" | "meals" | "favorites" | "personal" | "history">("recipes"),
    [r, setR] = useState<R | null>(null),
    [servings, setServings] = useState(2),
    [error, setError] = useState(false),
    [cooking, setCooking] = useState(false),
    [step, setStep] = useState(0);
  const load = async () => {
    try {
      setRows((await listRecipes({})).rows);
      setError(false);
    } catch {
      setError(true);
    }
  };
  useEffect(() => {
    void load();
  }, [snap]);
  const title = (a: R) =>
    lang === "ka" ? a.titleKa || a.title : lang === "sv" ? a.titleSv || a.title : a.title;
  const recipe = (existing?: R) =>
    f.open({
      title: phrase(lang, "newRecipe"),
      fields: [
        { key: "title", type: "text", label: t("title"), required: true },
        { key: "titleKa", type: "text", label: "ქართული" },
        { key: "titleSv", type: "text", label: "Svenska" },
        { key: "description", label: t("note"), type: "multiline" },
        { key: "servings", label: phrase(lang, "servings"), type: "number", required: true },
        {
          key: "ingredients",
          label: phrase(lang, "ingredients") + " (quantity | unit | name)",
          type: "multiline",
          required: true,
        },
        {
          key: "steps",
          label: phrase(lang, "steps") + " (one per line)",
          type: "multiline",
          required: true,
        },
        { key: "cuisine", type: "text", label: "Cuisine" },
        { key: "cookMinutes", label: t("starts"), type: "number" },
      ],
      initial: existing
        ? {
            ...existing,
            ingredients: existing.ingredients
              .map((a) => `${a.quantity}|${a.unit}|${a.name}`)
              .join("\n"),
            steps: existing.steps.map((a) => a.text).join("\n"),
          }
        : { servings: 2 },
      onSubmit: async (v) => {
        const ingredients = String(v["ingredients"])
          .split("\n")
          .filter(Boolean)
          .map((line) => {
            const [q, u, ...name] = line.split("|");
            return { name: name.join("|").trim(), quantity: Number(q), unit: u?.trim() ?? "" };
          });
        if (ingredients.some((a) => !a.name || !Number.isFinite(a.quantity))) return false;
        const body = {
          title: String(v["title"]),
          titleKa: String(v["titleKa"] || ""),
          titleSv: String(v["titleSv"] || ""),
          description: String(v["description"] || ""),
          servings: Number(v["servings"]),
          ingredients,
          steps: String(v["steps"])
            .split("\n")
            .filter(Boolean)
            .map((text) => ({ text })),
          cuisine: String(v["cuisine"] || "personal"),
          cookMinutes: Number(v["cookMinutes"] || 0),
          verification: "personal" as const,
        };
        const ok = await h.run(() =>
          existing ? updateRecipe({ ...body, id: existing.id }) : createRecipe(body),
        );
        if (ok) {
          setR(null);
          await load();
        }
        return ok;
      },
      onDelete: existing
        ? async () => {
            const ok = await h.run(() => deleteRecipe({ id: existing.id }));
            setR(null);
            await load();
            return ok;
          }
        : undefined,
    });
  const plan = (selected?: R) =>
    f.open({
      title: phrase(lang, "planMeal"),
      fields: [
        { key: "onDate", label: t("date"), type: "date", required: true },
        {
          key: "slot",
          label: t("kind"),
          type: "choice",
          required: true,
          options: (["breakfast", "lunch", "dinner", "dessert"] as const).map((a) => ({
            value: a,
            label: phrase(lang, a),
          })),
        },
        { key: "title", type: "text", label: t("title"), required: true },
        { key: "servings", label: phrase(lang, "servings"), type: "number", required: true },
      ],
      initial: {
        onDate: h.today,
        slot: "dinner",
        title: selected?.title ?? "",
        servings: selected?.servings ?? 2,
      },
      onSubmit: async (v) => {
        const ok = await h.run(() =>
          createMeal({
            onDate: String(v["onDate"]),
            slot: v["slot"] as "dinner",
            title: String(v["title"]),
            servings: Number(v["servings"]),
            recipeId: selected?.id ?? null,
          }),
        );
        await l.refresh();
        return ok;
      },
    });
  const favorite = r ? l.data?.feedback.find((a) => a.recipeId === r.id) : null;
  const visible = rows.filter(
    (a) =>
      !a.archived &&
      (tab === "favorites"
        ? l.data?.feedback.some((f) => f.recipeId === a.id && f.favorite)
        : tab === "personal"
          ? a.verification === "personal"
          : true),
  );
  return (
    <>
      <Page
        title={phrase(lang, "kitchen")}
        actions={
          <IconButton name="plus" label={phrase(lang, "newRecipe")} onPress={() => recipe()} />
        }
      >
        <View className="mb-margin flex-row flex-wrap gap-stack">
          {(["recipes", "meals", "favorites", "personal", "history"] as const).map((a) => (
            <Chip
              key={a}
              label={phrase(lang, a)}
              selected={tab === a}
              onPress={() => {
                setR(null);
                setTab(a);
              }}
            />
          ))}
        </View>
        {r ? (
          <>
            <Display size={28}>{title(r)}</Display>
            <Muted className="mt-item">{r.description}</Muted>
            <View className="my-margin flex-row gap-stack">
              <IconButton name="pencil" label={t("edit")} onPress={() => recipe(r)} />
              <IconButton
                name="heart"
                label={phrase(lang, "favorites")}
                onPress={() =>
                  void h.run(async () => {
                    await saveRecipeFeedback({ recipeId: r.id, favorite: !favorite?.favorite });
                    await l.refresh();
                  })
                }
              />
              <IconButton
                name="calendar"
                label={phrase(lang, "planMeal")}
                onPress={() => plan(r)}
              />
            </View>
            <View className="mb-margin flex-row items-center gap-stack">
              <Text className="flex-1 text-[17px] text-foreground">
                {phrase(lang, "servings")}: {servings}
              </Text>
              <IconButton
                name="minus"
                label="Fewer servings"
                onPress={() => setServings(Math.max(1, servings - 1))}
              />
              <IconButton
                name="plus"
                label="More servings"
                onPress={() => setServings(servings + 1)}
              />
            </View>
            <Sheet>
              {r.ingredients.map((a, i) => (
                <Row
                  key={i}
                  title={
                    lang === "ka" ? a.nameKa || a.name : lang === "sv" ? a.nameSv || a.name : a.name
                  }
                  value={`${Number((a.quantity * (a.scalable ? servings / r.servings : 1)).toFixed(3))} ${a.unit}`}
                />
              ))}
            </Sheet>
            <PrimaryButton
              label={t("addItem")}
              onPress={() =>
                f.open({
                  title: t("shopping"),
                  fields: [
                    {
                      key: "listId",
                      label: t("shopping"),
                      type: "choice",
                      required: true,
                      options: snap.lists.map((a) => ({
                        value: a.id,
                        label: a.name || a.systemKey || t("shopping"),
                      })),
                    },
                  ],
                  initial: { listId: snap.lists[0]?.id },
                  onSubmit: (v) =>
                    h.run(async () => {
                      for (const a of r.ingredients)
                        if (!a.optional)
                          await createShoppingItem({
                            listId: String(v["listId"]),
                            name: a.name,
                            quantity: a.quantity * (a.scalable ? servings / r.servings : 1) || 1,
                            unit: a.unit,
                            category: "other",
                            priceMinor: null,
                          });
                    }),
                })
              }
            />
            <Display size={22} className="mt-group">
              {phrase(lang, "steps")}
            </Display>
            {r.steps.map((a, i) => (
              <Text key={i} className="mt-item text-[17px] leading-[26px] text-foreground">
                {i + 1}. {a.text}
              </Text>
            ))}
            <PrimaryButton label={phrase(lang, "cook")} onPress={() => setCooking(true)} />
            {cooking ? (
              <View className="mt-group rounded-card bg-card p-margin">
                <Muted>
                  {step + 1} / {r.steps.length}
                </Muted>
                <Text className="my-group text-[22px] leading-[30px] text-foreground">
                  {r.steps[step]?.text}
                </Text>
                {step < r.steps.length - 1 ? (
                  <PrimaryButton label={t("continue")} onPress={() => setStep(step + 1)} />
                ) : (
                  <PrimaryButton
                    label={phrase(lang, "done")}
                    onPress={() =>
                      void h.run(async () => {
                        await createCooking({
                          recipeId: r.id,
                          title: r.title,
                          completedAt: new Date().toISOString(),
                          step,
                        });
                        setCooking(false);
                        await l.refresh();
                      })
                    }
                  />
                )}
              </View>
            ) : null}
          </>
        ) : tab === "meals" ? (
          <>
            <PrimaryButton label={phrase(lang, "planMeal")} onPress={() => plan()} />
            <Sheet>
              {l.data?.meals.map((a) => (
                <Row
                  key={a.id}
                  title={a.title}
                  detail={`${a.onDate} ${a.slot}`}
                  trailing={
                    <IconButton
                      name="trash"
                      label={t("delete")}
                      onPress={() =>
                        void h.run(async () => {
                          await deleteMeal({ id: a.id });
                          await l.refresh();
                        })
                      }
                    />
                  }
                />
              ))}
            </Sheet>
          </>
        ) : tab === "history" ? (
          <Sheet>
            {l.data?.cooking.map((a) => (
              <Row
                key={a.id}
                title={a.title}
                detail={a.completedAt?.slice(0, 10) ?? phrase(lang, "cook")}
              />
            ))}
          </Sheet>
        ) : (
          <>
            <Sheet>
              {visible.map((a) => (
                <Row
                  key={a.id}
                  title={title(a)}
                  detail={`${a.cuisine} · ${a.prepMinutes + a.cookMinutes} min`}
                  onPress={() => {
                    setR(a);
                    setServings(a.servings);
                  }}
                />
              ))}
            </Sheet>
            {!visible.length ? (
              <Empty
                icon="fork.knife"
                title={phrase(lang, "awaiting")}
                body={phrase(lang, "awaitingBody")}
                action={phrase(lang, "newRecipe")}
                onAction={() => recipe()}
              />
            ) : null}
            {error ? <PrimaryButton label={t("retry")} onPress={() => void load()} /> : null}
          </>
        )}
      </Page>
      {f.element}
    </>
  );
}
