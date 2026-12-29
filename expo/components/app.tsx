// The parts every OurHome screen is built from.
import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Platform, Pressable, RefreshControl, ScrollView, Text as RNText, type TextProps, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { display, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function T({ className, ...props }: TextProps) {
  return <RNText className={cn("text-[17px] leading-[22px] text-foreground", className)} {...props} />;
}
export function Muted({ className, ...props }: TextProps) {
  return <RNText className={cn("text-[15px] leading-[20px] text-muted-foreground", className)} {...props} />;
}
// Ledger figures and titles, in the display face.
export function Display({ size = 28, className, style, ...props }: TextProps & { size?: number }) {
  return (
    <RNText
      className={cn("text-foreground", className)}
      style={[{ fontFamily: display, fontSize: size, lineHeight: Math.round(size * 1.2), fontVariant: ["tabular-nums"], letterSpacing: size >= 28 ? -0.4 : 0 }, style]}
      {...props}
    />
  );
}

export function Icon({ name, size = 20, color }: { name: SFSymbol; size?: number; color?: string }) {
  const c = useThemeColors();
  return <SymbolView {...symbolProps(name)} size={size} tintColor={color ?? c.foreground} />;
}

export function IconButton({ name, label, onPress, tone = "plain" }: { name: SFSymbol; label: string; onPress: () => void; tone?: "plain" | "filled" }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn("min-h-[44px] min-w-[44px] items-center justify-center rounded-full", tone === "filled" ? "bg-primary active:opacity-80" : "bg-secondary active:opacity-70")}
    >
      <Icon name={name} size={20} color={tone === "filled" ? c.primaryForeground : c.foreground} />
    </Pressable>
  );
}

// A tab's scrolling page: title in the display face, actions beside it, room under the floating bar.
export function Page({ title, eyebrow, actions, children, tab = true }: { title?: string; eyebrow?: string; actions?: ReactNode; children: ReactNode; tab?: boolean }) {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { refresh } = useStore();
  const c = useThemeColors();
  const top = tab ? (Platform.OS === "ios" ? 8 : insets.top + 8) : 16;
  const bottom = tab ? (Platform.OS === "web" ? clearance : 24) + 16 : insets.bottom + 32;
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[readable, { paddingTop: top, paddingBottom: bottom, paddingHorizontal: 20 }]}
      refreshControl={<RefreshControl refreshing={false} onRefresh={() => void refresh()} tintColor={c.primary} />}
    >
      {title ? (
        <View className="mb-inset flex-row items-end gap-item">
          <View className="flex-1">
            {eyebrow ? <Muted className="text-[13px] uppercase tracking-widest">{eyebrow}</Muted> : null}
            <Display size={28} numberOfLines={2} adjustsFontSizeToFit>{title}</Display>
          </View>
          <View className="flex-row gap-stack pb-1">{actions}</View>
        </View>
      ) : null}
      {children}
    </ScrollView>
  );
}

export function Section({ title, action, onAction, children, className }: { title: string; action?: string; onAction?: () => void; children: ReactNode; className?: string }) {
  return (
    <View className={cn("mt-group", className)}>
      <View className="mb-item min-h-[28px] flex-row items-center">
        <RNText className="flex-1 text-[13px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</RNText>
        {action && onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction} hitSlop={12} className="min-h-[28px] justify-center active:opacity-60">
            <RNText className="text-[15px] font-medium text-primary">{action}</RNText>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

// One paper surface holding ruled rows.
export function Sheet({ children, className }: { children: ReactNode; className?: string }) {
  const c = useThemeColors();
  return (
    <View
      className={cn("overflow-hidden rounded-card bg-card", className)}
      style={{ borderWidth: 1, borderColor: c.border, shadowColor: c.foreground, shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 }}
    >
      {children}
    </View>
  );
}

export function Row({
  title,
  detail,
  value,
  valueTone,
  lead,
  onPress,
  last,
  struck,
  trailing,
}: {
  title: string;
  detail?: string | undefined;
  value?: string | undefined;
  valueTone?: "plain" | "good" | "bad" | "muted";
  lead?: ReactNode;
  onPress?: (() => void) | undefined;
  last?: boolean;
  struck?: boolean;
  trailing?: ReactNode;
}) {
  const tone = valueTone === "good" ? "text-primary" : valueTone === "bad" ? "text-destructive" : valueTone === "muted" ? "text-muted-foreground" : "text-foreground";
  const body = (
    <View className="min-h-[56px] flex-row items-center gap-item px-inset py-stack">
      {lead}
      <View className="flex-1">
        <RNText numberOfLines={2} className={cn("text-[17px] leading-[22px] text-foreground", struck && "text-muted-foreground")} style={struck ? { textDecorationLine: "line-through" } : undefined}>
          {title}
        </RNText>
        {detail ? (
          <RNText numberOfLines={1} className="text-[13px] leading-[18px] text-muted-foreground">
            {detail}
          </RNText>
        ) : null}
      </View>
      {value ? (
        <RNText className={cn("text-[17px] font-medium", tone)} style={{ fontVariant: ["tabular-nums"] }}>
          {value}
        </RNText>
      ) : null}
      {trailing}
    </View>
  );
  return (
    <View>
      {onPress ? (
        <Pressable accessibilityRole="button" onPress={onPress} className="active:bg-secondary">
          {body}
        </Pressable>
      ) : (
        body
      )}
      {last ? null : <View className="ml-inset h-hairline bg-border" />}
    </View>
  );
}

export function Dot({ color, size = 12 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

// The round box that ticks an item, a task or a bill off.
export function Check({ checked, onPress, label }: { checked: boolean; onPress: () => void; label: string }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={() => {
        tick();
        onPress();
      }}
      hitSlop={8}
      className="min-h-[44px] min-w-[44px] items-start justify-center active:opacity-60"
    >
      <View
        className={cn("h-[26px] w-[26px] items-center justify-center rounded-full", checked ? "bg-primary" : "bg-transparent")}
        style={checked ? undefined : { borderWidth: 1.5, borderColor: c.mutedForeground }}
      >
        {checked ? <Icon name="checkmark" size={15} color={c.primaryForeground} /> : null}
      </View>
    </Pressable>
  );
}

export function Bar({ value, color, over }: { value: number; color?: string; over?: boolean }) {
  const c = useThemeColors();
  const share = Math.max(0, Math.min(1, value));
  return (
    <View className="h-[8px] overflow-hidden rounded-full bg-secondary">
      <View style={{ width: `${share * 100}%`, height: 8, borderRadius: 4, backgroundColor: over ? c.destructive : (color ?? c.primary) }} />
    </View>
  );
}

export function Chip({ label, selected, onPress, color }: { label: string; selected: boolean; onPress: () => void; color?: string | undefined }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn("min-h-[44px] flex-row items-center gap-stack rounded-full px-inset active:opacity-70", selected ? "bg-primary" : "bg-secondary")}
    >
      {color ? <Dot color={color} size={10} /> : null}
      <RNText className={cn("text-[15px] font-medium", selected ? "text-primary-foreground" : "text-foreground")}>{label}</RNText>
    </Pressable>
  );
}

export function Empty({ icon, title, body, action, onAction }: { icon: SFSymbol; title: string; body?: string; action?: string; onAction?: () => void }) {
  const c = useThemeColors();
  return (
    <View className="items-center px-inset py-pause">
      <View className="mb-inset h-[64px] w-[64px] items-center justify-center rounded-full bg-secondary">
        <Icon name={icon} size={28} color={c.primary} />
      </View>
      <Display size={22} className="text-center">
        {title}
      </Display>
      {body ? <Muted className="mt-stack text-center">{body}</Muted> : null}
      {action && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} className="mt-inset min-h-[48px] justify-center rounded-full bg-primary px-margin active:opacity-80">
          <RNText className="text-[17px] font-semibold text-primary-foreground">{action}</RNText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Skeleton() {
  return (
    <View className="gap-item px-margin pt-pause">
      <View className="h-[40px] w-2/3 rounded-control bg-muted" />
      <View className="h-[120px] rounded-card bg-muted" />
      <View className="h-[64px] rounded-card bg-muted" />
      <View className="h-[64px] rounded-card bg-muted" />
      <View className="h-[64px] rounded-card bg-muted" />
    </View>
  );
}

export function PrimaryButton({ label, onPress, busy, tone = "primary" }: { label: string; onPress: () => void; busy?: boolean; tone?: "primary" | "quiet" | "danger" }) {
  const box = tone === "primary" ? "bg-primary" : tone === "danger" ? "bg-destructive/10" : "bg-secondary";
  const text = tone === "primary" ? "text-primary-foreground" : tone === "danger" ? "text-destructive" : "text-foreground";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: !!busy }}
      disabled={!!busy}
      onPress={onPress}
      className={cn("min-h-[50px] items-center justify-center rounded-full px-margin active:opacity-80", box, busy && "opacity-60")}
    >
      <RNText className={cn("text-[17px] font-semibold", text)}>{label}</RNText>
    </Pressable>
  );
}
