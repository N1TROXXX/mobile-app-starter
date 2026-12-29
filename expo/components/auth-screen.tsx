// OurHome is private: this is the only screen a person without an account ever sees.
import { Image } from "expo-image";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { supabase } from "@/integrations/supabase/client";
import { type Lang, languageNames } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { useStore } from "@/lib/store";
import { getAppLinks } from "@/lib/api.gen";
import { signIn } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Display, Muted, PrimaryButton } from "./app";

export function AuthScreen() {
  const { t, lang, setLang } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"signIn" | "signUp" | "sent">("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ text: string; good?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const input = "min-h-[50px] rounded-control bg-input px-inset text-[17px] text-foreground";

  const submit = async () => {
    setMessage(null);
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setMessage({ text: t("invalidEmail") });
    if (password.length < 8) return setMessage({ text: t("passwordShort") });
    if (mode === "signUp" && !name.trim()) return setMessage({ text: t("required") });
    setBusy(true);
    try {
      if (mode === "signIn") {
        await signIn(address, password);
      } else {
        const links = await getAppLinks();
        const { data, error } = await supabase.auth.signUp({ email: address, password, options: { emailRedirectTo: links.homeUrl, data: { display_name: name.trim(), language: lang } } });
        if (error) throw error;
        if (!data.session) setMode("sent");
      }
    } catch (error) {
      const text = error instanceof Error ? error.message.toLowerCase() : "";
      if (text.includes("not confirmed")) setMessage({ text: t("confirmFirst") });
      else if (text.includes("invalid login")) setMessage({ text: t("wrongLogin") });
      else if (mode === "signUp" && (text.includes("database error") || text.includes("invitation"))) setMessage({ text: t("notInvited") });
      else setMessage({ text: t("signInFailed") });
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setMessage({ text: t("enterEmailFirst") });
    setBusy(true);
    try {
      const links = await getAppLinks();
      const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: links.resetPasswordUrl });
      setMessage(error ? { text: t("signInFailed") } : { text: t("resetSent"), good: true });
    } catch {
      setMessage({ text: t("signInFailed") });
    }
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { flexGrow: 1, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32, paddingHorizontal: 24 }]}>
        <Image source={require("../assets/icon.png")} style={{ width: 72, height: 72, borderRadius: 18 }} contentFit="cover" accessibilityLabel="OurHome" />
        <Display size={44} className="mt-margin">
          OurHome
        </Display>
        <Muted className="mt-stack text-[17px] leading-[24px]">{t("tagline")}</Muted>

        {mode === "sent" ? (
          <View className="mt-pause">
            <Display size={28}>{t("checkEmail")}</Display>
            <Muted className="mb-group mt-stack text-[17px] leading-[24px]">{t("checkEmailBody")}</Muted>
            <PrimaryButton label={t("signIn")} onPress={() => setMode("signIn")} />
          </View>
        ) : (
          <View className="mt-pause gap-item">
            {mode === "signUp" ? (
              <TextInput accessibilityLabel={t("yourName")} placeholder={t("yourName")} placeholderTextColor={c.mutedForeground} value={name} onChangeText={setName} textContentType="givenName" autoComplete="given-name" className={input} />
            ) : null}
            <TextInput accessibilityLabel={t("email")} placeholder={t("email")} placeholderTextColor={c.mutedForeground} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" autoComplete="email" className={input} />
            <TextInput accessibilityLabel={t("password")} placeholder={t("password")} placeholderTextColor={c.mutedForeground} value={password} onChangeText={setPassword} secureTextEntry textContentType={mode === "signUp" ? "newPassword" : "password"} autoComplete={mode === "signUp" ? "new-password" : "current-password"} onSubmitEditing={submit} className={input} />
            {message ? <Text className={cn("text-[15px]", message.good ? "text-primary" : "text-destructive")}>{message.text}</Text> : null}
            <View className="mt-stack">
              <PrimaryButton label={t(mode === "signIn" ? "signIn" : "createAccount")} onPress={submit} busy={busy} />
            </View>
            <Pressable accessibilityRole="button" onPress={() => { setMessage(null); setMode(mode === "signIn" ? "signUp" : "signIn"); }} className="min-h-[44px] items-center justify-center active:opacity-60">
              <Text className="text-[17px] font-medium text-primary">{t(mode === "signIn" ? "createAccount" : "haveAccount")}</Text>
            </Pressable>
            {mode === "signIn" ? (
              <Pressable accessibilityRole="button" onPress={reset} className="min-h-[44px] items-center justify-center active:opacity-60">
                <Text className="text-[15px] text-muted-foreground">{t("forgot")}</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        <View className="flex-1" />
        <Muted className="mt-group text-[13px] leading-[18px]">{t("inviteOnly")}</Muted>
        <View className="mt-inset flex-row gap-stack">
          {(Object.keys(languageNames) as Lang[]).map((l) => (
            <Pressable key={l} accessibilityRole="button" accessibilityState={{ selected: lang === l }} onPress={() => setLang(l)} className={cn("min-h-[44px] justify-center rounded-full px-inset active:opacity-70", lang === l ? "bg-primary" : "bg-secondary")}>
              <Text className={cn("text-[15px] font-medium", lang === l ? "text-primary-foreground" : "text-foreground")}>{languageNames[l]}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
