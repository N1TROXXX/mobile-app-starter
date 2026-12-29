import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { useStore } from "@/lib/store";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const { t } = useStore();
  const c = useThemeColors();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: t(tab.title), tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.md }} tintColor={color} size={size} /> }}
        />
      ))}
    </Tabs>
  );
}
