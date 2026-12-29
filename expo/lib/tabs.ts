import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { Key } from "./i18n";
import { palette } from "./theme";

// The app's places, most used first. Both tab layouts map over this list.
export const tabs: { name: string; title: Key; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol }[] = [
  { name: "index", title: "home", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "shopping", title: "shopping", sf: { default: "cart", selected: "cart.fill" }, md: "shopping_cart" },
  { name: "kitchen", title: "kitchen", sf: { default: "fork.knife", selected: "fork.knife" }, md: "restaurant" },
  { name: "calendar", title: "calendar", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today" },
  { name: "more", title: "more", sf: { default: "ellipsis.circle", selected: "ellipsis.circle.fill" }, md: "more_horiz" },
];
export const accent = palette.light.primary;
export const accentDark = palette.dark.primary;
export const accentTint = "#d7e4d6";
