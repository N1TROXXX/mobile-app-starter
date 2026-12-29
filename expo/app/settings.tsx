import Constants from "expo-constants";
import { useState } from "react";
import { Modal, Platform, View } from "react-native";

import { Chip, Icon, Muted, Page, PrimaryButton, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { useToast } from "@/components/ui/Toast";
import { createInvite, deleteInvite, deleteMyAccount, updateHousehold, updateProfile } from "@/lib/api.gen";
import { type Lang, languageNames } from "@/lib/i18n";
import { useHome } from "@/lib/store";
import { signOut } from "@/lib/supabase-auth";
import { askNotificationPermission, useNotificationPermission } from "@/lib/os/notifications";
import { useThemeColors } from "@/lib/theme";

export default function Settings() {
  const { t, lang, theme, setLang, setTheme, snap, run, session } = useHome();
  const c = useThemeColors();
  const form = useForm();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [primer, setPrimer] = useState(false);
  const { state: notificationPermission } = useNotificationPermission();
  const [busy, setBusy] = useState(false);
  const me = snap.members.find((m) => m.userId === snap.me);
  const full = snap.members.length + snap.invites.length >= 2;

  const text = (title: string, label: string, value: string, save: (v: string) => Promise<unknown>, type: "text" | "email" = "text") =>
    form.open({ title, fields: [{ key: "v", label, type, required: true }], initial: { v: value }, onSubmit: (v) => run(() => save(String(v["v"])), t("saved")) });

  return (
    <>
      <Page tab={false}>
        <Section title={t("profile")} className="mt-0">
          <Sheet>
            <Row title={me?.displayName || t("yourName")} detail={session?.user.email ?? undefined} lead={<Icon name="person.circle" color={c.primary} />} onPress={() => text(t("profile"), t("yourName"), me?.displayName ?? "", (v) => updateProfile({ displayName: v }))} trailing={<Icon name="pencil" size={16} color={c.mutedForeground} />} last />
          </Sheet>
        </Section>

        <Section title={t("language")}>
          <View className="flex-row flex-wrap gap-stack">
            {(Object.keys(languageNames) as Lang[]).map((l) => (
              <Chip key={l} label={languageNames[l]} selected={lang === l} onPress={() => setLang(l)} />
            ))}
          </View>
        </Section>

        <Section title={t("theme")}>
          <View className="flex-row flex-wrap gap-stack">
            {(["system", "light", "dark"] as const).map((v) => (
              <Chip key={v} label={t(`th_${v}`)} selected={theme === v} onPress={() => setTheme(v)} />
            ))}
          </View>
        </Section>

        <Section title={t("household")}>
          <Sheet>
            <Row title={snap.household.name} detail={t("householdName")} onPress={() => text(t("household"), t("householdName"), snap.household.name, (v) => updateHousehold({ name: v }))} trailing={<Icon name="pencil" size={16} color={c.mutedForeground} />} />
            {snap.members.map((m) => (
              <Row key={m.userId} title={m.displayName} detail={[m.userId === snap.me ? t("you") : null, m.role === "owner" ? t("owner") : null].filter(Boolean).join(" · ") || undefined} lead={<Icon name="person" color={c.primary} />} />
            ))}
            {snap.invites.map((i) => (
              <Row key={i.id} title={i.email} detail={`${t("invited")} · ${t("removeInvite")}`} lead={<Icon name="envelope" color={c.mutedForeground} />} onPress={() => void run(() => deleteInvite({ id: i.id }), t("deleted"))} />
            ))}
            <View className="p-inset">
              {full ? (
                <Muted>{snap.members.length >= 2 ? t("twoAdults") : t("inviteBody")}</Muted>
              ) : (
                <>
                  <Muted className="mb-item">{t("inviteBody")}</Muted>
                  <PrimaryButton tone="quiet" label={t("invitePartner")} onPress={() => text(t("invitePartner"), t("email"), "", (v) => createInvite({ email: v }), "email")} />
                </>
              )}
            </View>
          </Sheet>
        </Section>

        {Platform.OS !== "web" ? (
          <Section title={t("reminders")}>
            <Muted className="mb-item">{t("remindersBody")}</Muted>
            <PrimaryButton tone="quiet" label={notificationPermission === "granted" || notificationPermission === "provisional" ? t("remindersOn") : t("enableReminders")} onPress={() => setPrimer(true)} />
          </Section>
        ) : null}
        <Section title={t("privacy")}>
          <Muted>{t("privacyBody")}</Muted>
        </Section>

        <View className="mt-group gap-item">
          <PrimaryButton tone="quiet" label={t("signOut")} onPress={() => void signOut()} />
          {confirming ? (
            <View className="rounded-card bg-destructive/10 p-inset">
              <Muted className="mb-inset text-foreground">{t("deleteAccountBody")}</Muted>
              <View className="flex-row gap-item">
                <View className="flex-1"><PrimaryButton tone="quiet" label={t("cancel")} onPress={() => setConfirming(false)} /></View>
                <View className="flex-1">
                  <PrimaryButton
                    tone="danger"
                    label={t("delete")}
                    busy={busy}
                    onPress={async () => {
                      setBusy(true);
                      try {
                        await deleteMyAccount();
                        await signOut();
                      } catch {
                        toast.show({ message: t("saveFailed") });
                        setBusy(false);
                      }
                    }}
                  />
                </View>
              </View>
            </View>
          ) : (
            <PrimaryButton tone="danger" label={t("deleteAccount")} onPress={() => setConfirming(true)} />
          )}
          <Muted className="text-center text-[13px]">OurHome · {t("version")} {Constants.expoConfig?.version ?? "1.0.0"}</Muted>
        </View>
      </Page>
      <Modal visible={primer} transparent animationType="slide" onRequestClose={() => setPrimer(false)}>
        <View className="flex-1 justify-end bg-foreground/30">
          <View className="gap-inset rounded-t-hero bg-card px-margin pb-pause pt-group">
            <Muted className="text-[22px] text-foreground">{t("reminders")}</Muted>
            <Muted>{t("remindersBody")}</Muted>
            <PrimaryButton label={t("continue")} onPress={async () => { setPrimer(false); await askNotificationPermission(); }} />
          </View>
        </View>
      </Modal>
      {form.element}
    </>
  );
}
