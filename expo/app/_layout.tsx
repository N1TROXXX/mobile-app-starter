// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import Constants from "expo-constants";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useLayoutEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { ExpandHost } from "../components/ui/ExpandCard";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { navigationThemes, useAppColorScheme } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";
import { Fraunces_500Medium, Fraunces_600SemiBold, useFonts } from "@expo-google-fonts/fraunces";
import { View } from "react-native";
import { Empty, Skeleton } from "../components/app";
import { AuthScreen } from "../components/auth-screen";
import { LovableApiGate } from "../components/lovable-api-gate";
import { ReminderSchedules } from "../components/reminders";
import { StoreProvider, useStore } from "../lib/store";
import { useThemeColors } from "../lib/theme";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

// Nothing of the household is drawn until someone has signed in and their data has arrived.
function Household() {
  const { session, authLoading, status, snap, t, refresh } = useStore();
  const c = useThemeColors();
  if (authLoading) return <View style={{ flex: 1, backgroundColor: c.background }} />;
  if (!session) return <AuthScreen />;
  if (!snap) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background, justifyContent: "center" }}>
        {status === "loading" ? (
          <Skeleton />
        ) : status === "offline" ? (
          <Empty icon="wifi" title={t("backendOff")} />
        ) : (
          <Empty icon="wifi" title={t("loadFailed")} action={t("retry")} onAction={() => void refresh()} />
        )}
      </View>
    );
  }
  const pushed = { headerShown: true, headerBackTitle: t("home"), headerShadowVisible: false, headerTintColor: c.primary, headerTitleStyle: { color: c.foreground }, headerStyle: { backgroundColor: c.background } };
  return (
    <>
    <ReminderSchedules />
    <Stack screenOptions={{ headerShown: false, ...platformStackOptions, contentStyle: { backgroundColor: c.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="family" options={{ ...pushed, title: t("family") }} />
      <Stack.Screen name="documents" options={{ ...pushed, title: t("documents") }} />
      <Stack.Screen name="settings" options={{ ...pushed, title: t("settings") }} />
      <Stack.Screen name="money/reports" options={{ ...pushed, title: t("reports"), headerBackTitle: t("money") }} />
      <Stack.Screen name="money/plan" options={{ ...pushed, title: t("repeating"), headerBackTitle: t("money") }} />
      <Stack.Screen name="money/categories" options={{ ...pushed, title: t("categories"), headerBackTitle: t("money") }} />
      <Stack.Screen name="money/import" options={{ ...pushed, title: t("importCsv"), headerBackTitle: t("money") }} />
    </Stack>
    </>
  );
}

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  const [fontsLoaded] = useFonts({ Fraunces_500Medium, Fraunces_600SemiBold });

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady || !fontsLoaded) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <ExpandHost>
                  <StoreProvider>
                    <LovableApiGate>
                      <Household />
                    </LovableApiGate>
                  </StoreProvider>
                </ExpandHost>
                <ToastHost />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
