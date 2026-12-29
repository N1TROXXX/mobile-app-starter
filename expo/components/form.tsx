// One sheet for every add and edit: the fields are described, the sheet draws, checks and returns them.
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DateField, Toggle } from "@/components/native";
import { amountInput, parseAmount } from "@/lib/finance";
import { readable } from "@/lib/layout";
import { useStore } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { fromDate, toDate } from "@/lib/time";
import { cn } from "@/lib/utils";

import { Chip, Display, Muted, PrimaryButton } from "./app";

export type Option = { value: string; label: string; color?: string };
type Values = Record<string, unknown>;
export type Field = {
  key: string;
  label: string;
  type: "text" | "multiline" | "email" | "money" | "number" | "date" | "time" | "choice" | "toggle";
  required?: boolean;
  // A date, time or choice that may be left unset.
  nullable?: boolean;
  options?: Option[];
  show?: (values: Values) => boolean;
  placeholder?: string;
  // Money that may be below zero (an opening balance).
  signed?: boolean;
};

export type FormProps = {
  visible: boolean;
  title: string;
  fields: Field[];
  initial: Values;
  onClose: () => void;
  // Gets clean values: money as öre, numbers as numbers, unset as null. Return false to keep the sheet open.
  onSubmit: (values: Values) => Promise<boolean | void> | boolean | void;
  onDelete?: (() => Promise<unknown> | void) | undefined;
  submitLabel?: string;
};

const clockToDate = (clock: string) => {
  const [h = 9, m = 0] = clock.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};
const dateToClock = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export function Form({ visible, title, fields, initial, onClose, onSubmit, onDelete, submitLabel }: FormProps) {
  const { t, today } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const start: Values = {};
    for (const f of fields) {
      const v = initial[f.key];
      if (f.type === "money") start[f.key] = typeof v === "number" ? amountInput(v) : "";
      else if (f.type === "number") start[f.key] = typeof v === "number" ? String(v).replace(".", ",") : "";
      else if (f.type === "toggle") start[f.key] = v === true;
      else if (f.type === "text" || f.type === "multiline" || f.type === "email") start[f.key] = typeof v === "string" ? v : "";
      else start[f.key] = v ?? null;
    }
    setValues(start);
    setErrors({});
    setBusy(false);
    setConfirming(false);
    // The sheet reads its starting values once, when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const set = (key: string, value: unknown) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: "" } : e));
  };
  const shown = fields.filter((f) => !f.show || f.show(values));

  const submit = async () => {
    const out: Values = {};
    const problems: Record<string, string> = {};
    for (const f of fields) {
      const visibleField = !f.show || f.show(values);
      const raw = values[f.key];
      if (f.type === "money") {
        const text = String(raw ?? "").trim();
        if (!text) {
          out[f.key] = null;
          if (f.required && visibleField) problems[f.key] = t("required");
        } else {
          const minor = parseAmount(text);
          if (minor === null || (!f.signed && minor < 0)) problems[f.key] = t("invalidAmount");
          else out[f.key] = minor;
        }
      } else if (f.type === "number") {
        const n = Number(String(raw ?? "").replace(",", ".").trim());
        if (!String(raw ?? "").trim() || !Number.isFinite(n) || n <= 0) {
          if (visibleField) problems[f.key] = t("required");
        } else out[f.key] = n;
      } else if (f.type === "text" || f.type === "multiline" || f.type === "email") {
        const text = String(raw ?? "").trim();
        out[f.key] = text;
        if (f.required && visibleField && !text) problems[f.key] = t("required");
        else if (f.type === "email" && text && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) problems[f.key] = t("invalidEmail");
      } else {
        out[f.key] = raw ?? (f.type === "toggle" ? false : null);
        if (f.required && visibleField && (raw === null || raw === undefined)) problems[f.key] = t("required");
      }
    }
    setErrors(problems);
    if (Object.values(problems).some(Boolean)) return;
    setBusy(true);
    const ok = await onSubmit(out);
    setBusy(false);
    if (ok !== false) onClose();
  };

  const inputClass = "min-h-[48px] rounded-control bg-input px-inset py-item text-[17px] text-foreground";

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View className="flex-row items-center px-margin pt-inset" style={{ paddingTop: Platform.OS === "android" ? insets.top + 16 : 16 }}>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={8} className="min-h-[44px] min-w-[72px] justify-center active:opacity-60">
            <Text className="text-[17px] text-primary">{t("cancel")}</Text>
          </Pressable>
          <View className="flex-1" />
          <Pressable accessibilityRole="button" onPress={submit} disabled={busy} hitSlop={8} className={cn("min-h-[44px] min-w-[72px] items-end justify-center active:opacity-60", busy && "opacity-50")}>
            <Text className="text-[17px] font-semibold text-primary">{submitLabel ?? t("save")}</Text>
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: insets.bottom + 48 }]}>
          <Display size={28} className="mb-margin mt-stack">
            {title}
          </Display>
          <View className="gap-margin">
            {shown.map((f) => {
              const error = errors[f.key];
              const value = values[f.key];
              return (
                <View key={f.key}>
                  {f.type === "toggle" ? (
                    <Toggle label={f.label} value={value === true} onChange={(v) => set(f.key, v)} />
                  ) : (
                    <>
                      <Text className="mb-stack text-[13px] font-semibold uppercase tracking-widest text-muted-foreground">
                        {f.label}
                        {!f.required && (f.type === "text" || f.type === "multiline" || f.type === "money") ? ` · ${t("optional")}` : ""}
                      </Text>
                      {f.type === "text" || f.type === "email" || f.type === "multiline" || f.type === "money" || f.type === "number" ? (
                        <TextInput
                          accessibilityLabel={f.label}
                          value={String(value ?? "")}
                          onChangeText={(v) => set(f.key, v)}
                          placeholder={f.placeholder ?? (f.type === "money" ? "0,00" : undefined)}
                          placeholderTextColor={c.mutedForeground}
                          keyboardType={f.type === "money" || f.type === "number" ? "decimal-pad" : f.type === "email" ? "email-address" : "default"}
                          autoCapitalize={f.type === "email" ? "none" : "sentences"}
                          autoCorrect={f.type !== "email"}
                          multiline={f.type === "multiline"}
                          textAlignVertical={f.type === "multiline" ? "top" : "center"}
                          className={cn(inputClass, f.type === "multiline" && "min-h-[120px]")}
                          style={f.type === "money" ? { fontVariant: ["tabular-nums"] } : undefined}
                        />
                      ) : null}
                      {f.type === "choice" ? (
                        <View className="flex-row flex-wrap gap-stack">
                          {f.nullable ? <Chip label={f.placeholder ?? t("none")} selected={value === null || value === undefined} onPress={() => set(f.key, null)} /> : null}
                          {(f.options ?? []).map((o) => (
                            <Chip key={o.value} label={o.label} color={o.color} selected={value === o.value} onPress={() => set(f.key, o.value)} />
                          ))}
                        </View>
                      ) : null}
                      {f.type === "date" || f.type === "time" ? (
                        typeof value === "string" ? (
                          <View className="flex-row items-center gap-item">
                            <View className="flex-1">
                              {f.type === "date" ? (
                                <DateField label={f.label} value={toDate(value)} onChange={(d) => set(f.key, fromDate(d))} />
                              ) : (
                                <DateField label={f.label} mode="time" value={clockToDate(value)} onChange={(d) => set(f.key, dateToClock(d))} />
                              )}
                            </View>
                            {f.nullable ? (
                              <Pressable accessibilityRole="button" onPress={() => set(f.key, null)} className="min-h-[44px] justify-center px-stack active:opacity-60">
                                <Text className="text-[15px] text-primary">{t("none")}</Text>
                              </Pressable>
                            ) : null}
                          </View>
                        ) : (
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => set(f.key, f.type === "date" ? today : "09:00")}
                            className="min-h-[48px] justify-center rounded-control bg-input px-inset active:opacity-70"
                          >
                            <Text className="text-[17px] text-muted-foreground">{f.placeholder ?? `${t("add")} ${f.label.toLowerCase()}`}</Text>
                          </Pressable>
                        )
                      ) : null}
                    </>
                  )}
                  {error ? <Text className="mt-stack text-[15px] text-destructive">{error}</Text> : null}
                </View>
              );
            })}
          </View>
          {onDelete ? (
            <View className="mt-pause">
              {confirming ? (
                <View className="rounded-card bg-destructive/10 p-inset">
                  <Text className="text-[17px] font-semibold text-foreground">{t("confirmDelete")}</Text>
                  <Muted className="mb-inset">{t("confirmDeleteBody")}</Muted>
                  <View className="flex-row gap-item">
                    <View className="flex-1">
                      <PrimaryButton tone="quiet" label={t("cancel")} onPress={() => setConfirming(false)} />
                    </View>
                    <View className="flex-1">
                      <PrimaryButton
                        tone="danger"
                        label={t("delete")}
                        busy={busy}
                        onPress={async () => {
                          setBusy(true);
                          await onDelete();
                          setBusy(false);
                          onClose();
                        }}
                      />
                    </View>
                  </View>
                </View>
              ) : (
                <PrimaryButton tone="danger" label={t("delete")} onPress={() => setConfirming(true)} />
              )}
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// Opens one form at a time for a screen: `open(props)` shows it, the sheet closes itself.
export function useForm() {
  const [props, setProps] = useState<Omit<FormProps, "visible" | "onClose"> | null>(null);
  const [visible, setVisible] = useState(false);
  const open = (next: Omit<FormProps, "visible" | "onClose">) => {
    setProps(next);
    setVisible(true);
  };
  const element = props ? <Form {...props} visible={visible} onClose={() => setVisible(false)} /> : null;
  return { open, element };
}
