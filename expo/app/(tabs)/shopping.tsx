import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { Check, Chip, Display, Empty, IconButton, Muted, Page, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { clearCheckedItems, createShoppingItem, createShoppingList, deleteShoppingList, updateShoppingItem, updateShoppingList } from "@/lib/api.gen";
import * as Crypto from "expo-crypto";
import {enqueueShopping,flushShopping,readOutbox} from "@/lib/shopping-offline";
import {phrase} from "@/lib/lifestyle-i18n";
import {KeyboardAvoidingView,Platform,Share} from "react-native";
import { itemForm, SHOP_KINDS } from "@/lib/forms";
import { listName, translate_key, useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

export default function Shopping() {
  const home = useHome();
  const { t, snap, run, patch } = home;
  const c = useThemeColors();
  const form = useForm();
  const params = useLocalSearchParams<{ list?: string }>();
  const [listId, setListId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending,setPending]=useState(0);
  const [shoppingMode,setShoppingMode]=useState(false);
  useEffect(()=>{void readOutbox(snap.me).then(a=>setPending(a.length));},[snap]);
  useEffect(() => {
    if (params.list) setListId(params.list);
  }, [params.list]);
  const list = snap.lists.find((l) => l.id === listId) ?? snap.lists[0];
  const items = snap.items.filter((i) => i.listId === list?.id);
  const open = items.filter((i) => !i.checkedAt);
  const bought = items.filter((i) => i.checkedAt);
  const cost = (rows: typeof items) => rows.reduce((sum, i) => sum + Math.round((i.priceMinor ?? 0) * i.quantity), 0);
  const names = new Set(open.map((i) => i.name.toLowerCase()));
  const often = snap.products.filter((p) => !names.has(p.name.toLowerCase())).slice(0, 10);

  const add = (name: string, extra?: { category?: string; priceMinor?: number | null }) => {
    const clean = name.trim();
    if (!clean || !list) return;
    setDraft("");
    const known = snap.products.find((p) => p.name.toLowerCase() === clean.toLowerCase());
    const id=Crypto.randomUUID();
    const payload={listId:list.id,name:clean,quantity:1,category:extra?.category??known?.category??"other"};
    patch(s=>({...s,items:[...s.items,{id,...payload,priceMinor:null,checkedAt:null,createdAt:new Date().toISOString(),revision:0}]}));
    void (async()=>{await enqueueShopping(snap.me,{itemId:id,revision:0,action:"create",payload});setPending((await readOutbox(snap.me)).length);await flushShopping(snap.me);await home.refresh();})();
  };
  const toggle = (id: string, checked: boolean) => {
    patch((s) => ({ ...s, items: s.items.map((x) => (x.id === id ? { ...x, checkedAt: checked ? new Date().toISOString() : null } : x)) }));
    void (async()=>{await enqueueShopping(snap.me,{itemId:id,revision:snap.items.find(a=>a.id===id)?.revision??0,action:"update",payload:{checked}});setPending((await readOutbox(snap.me)).length);await flushShopping(snap.me);await home.refresh();})();
  };
  const listForm = (existing?: (typeof snap.lists)[number]) =>
    form.open({
      title: t(existing ? "editList" : "newList"),
      fields: [{ key: "name", label: t("name"), type: "text", required: true }],
      initial: { name: existing ? listName(t, existing) : "" },
      onSubmit: async (v) => {
        const name = String(v["name"]);
        if (existing) return run(() => updateShoppingList({ id: existing.id, name }));
        let made: string | null = null;
        const ok = await run(async () => {
          made = (await createShoppingList({ name })).id;
        });
        if (made) setListId(made);
        return ok;
      },
      onDelete: existing && snap.lists.length > 1 ? () => run(() => deleteShoppingList({ id: existing.id }), t("deleted")) : undefined,
    });

  const groups = SHOP_KINDS.map((k) => ({ kind: k, rows: open.filter((i) => (SHOP_KINDS as readonly string[]).includes(i.category) ? i.category === k : k === "other") })).filter((g) => g.rows.length);

  return (
    <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":"height"}>
      <Page
        title={t("shopping")}
        actions={
          <>
            {list ? <IconButton name="pencil" label={t("editList")} onPress={() => listForm(list)} /> : null}
            <IconButton name="plus" label={t("newList")} onPress={() => listForm()} />
          </>
        }
      >
        {pending?<Muted>{phrase(home.lang,"offline")} ({pending})</Muted>:null}
        <View className="mb-item flex-row gap-stack"><Chip label="Shopping mode" selected={shoppingMode} onPress={()=>setShoppingMode(!shoppingMode)}/><Chip selected={false} label="Share" onPress={()=>void Share.share({message:listName(t,list!)+"\n"+items.map(a=>`${a.checkedAt?"✓":"□"} ${a.quantity} ${a.unit??""} ${a.name}`).join("\n")})}/></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {snap.lists.map((l) => {
            const left = snap.items.filter((i) => i.listId === l.id && !i.checkedAt).length;
            return <Chip key={l.id} label={left ? `${listName(t, l)} · ${left}` : listName(t, l)} selected={l.id === list?.id} onPress={() => setListId(l.id)} />;
          })}
        </ScrollView>

        <View className="mt-inset flex-row items-center gap-stack">
          <TextInput
            accessibilityLabel={t("addItem")}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => add(draft)}
            placeholder={t("addItem")}
            placeholderTextColor={c.mutedForeground}
            returnKeyType="done"
            submitBehavior="submit"
            className="min-h-[50px] flex-1 rounded-control bg-input px-inset text-[17px] text-foreground"
          />
          <IconButton tone="filled" name="plus" label={t("add")} onPress={() => (draft.trim() ? add(draft) : list && itemForm(home, form.open, list.id))} />
        </View>

        {groups.map((g) => (
          <Section key={g.kind} title={translate_key(t, `s_${g.kind}`)} className="mt-margin">
            <Sheet>
              {g.rows.map((it, i) => (
                <Row
                  key={it.id}
                  title={it.name}
                  detail={it.quantity !== 1 ? `× ${String(it.quantity).replace(".", ",")}` : undefined}
                  valueTone="muted"
                  last={i === g.rows.length - 1}
                  onPress={() => list && itemForm(home, form.open, list.id, it)}
                  lead={<Check checked={false} label={`${t("bought")}: ${it.name}`} onPress={() => toggle(it.id, true)} />}
                />
              ))}
            </Sheet>
          </Section>
        ))}

        {often.length > 0 ? (
          <Section title={t("often")}>
            <View className="flex-row flex-wrap gap-stack">
              {often.map((p) => (
                <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${t("add")}: ${p.name}`} onPress={() => add(p.name, { category: p.category, priceMinor: p.priceMinor })} className="min-h-[44px] flex-row items-center gap-inline rounded-full bg-secondary px-inset active:opacity-70">
                  <Text className="text-[15px] text-primary">+</Text>
                  <Text className="text-[15px] text-foreground">{p.name}</Text>
                </Pressable>
              ))}
            </View>
          </Section>
        ) : null}

        {bought.length > 0 && list ? (
          <Section title={`${t("bought")} · ${bought.length}`} action={t("clearBought")} onAction={() => void run(() => clearCheckedItems({ listId: list.id }))}>
            <Sheet>
              {bought.map((it, i) => (
                <Row key={it.id} title={it.name} struck last={i === bought.length - 1} lead={<Check checked label={it.name} onPress={() => toggle(it.id, false)} />} />
              ))}
            </Sheet>
          </Section>
        ) : null}
      </Page>
      {form.element}
    </KeyboardAvoidingView>
  );
}
