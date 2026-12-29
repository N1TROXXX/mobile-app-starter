// The household's data on this phone: loaded through the API, refreshed when the other phone rings the doorbell.
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import { colorScheme } from "nativewind";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/integrations/supabase/client";

import { type GetSnapshotOutput, getSnapshot, type ListTransactionsOutput, listTransactions, updateProfile } from "./api.gen";
import { type Key, type Lang, translate } from "./i18n";
import { BackendUnavailableError } from "./lovable-api";
import { useSession } from "./supabase-auth";
import {cachedShopping,saveShopping,purgeShopping,flushShopping} from "./shopping-offline";
import { today } from "./time";

export type Snapshot = GetSnapshotOutput;
export type Transaction = ListTransactionsOutput["transactions"][number];
export type ThemeChoice = "system" | "light" | "dark";
type Status = "loading" | "ready" | "error" | "offline";

type Store = {
  session: Session | null;
  authLoading: boolean;
  lang: Lang;
  theme: ThemeChoice;
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeChoice) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  snap: Snapshot | null;
  txs: Transaction[];
  status: Status;
  today: string;
  refresh: () => Promise<void>;
  // Runs a change, then reloads. Returns false (and says so) when it failed.
  run: (change: () => Promise<unknown>, doneMessage?: string) => Promise<boolean>;
  // Shows a change at once, before the server answers.
  patch: (change: (snap: Snapshot) => Snapshot) => void;
  nameOf: (userId: string | null) => string;
};

const Ctx = createContext<Store | null>(null);
const isLang = (v: unknown): v is Lang => v === "en" || v === "sv" || v === "ka";
const isTheme = (v: unknown): v is ThemeChoice => v === "system" || v === "light" || v === "dark";

export function StoreProvider({ children }: { children: ReactNode }) {
  const { session, loading: authLoading } = useSession();
  const toast = useToast();
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<ThemeChoice>("system");
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [day, setDay] = useState(today());
  const userId = session?.user.id ?? null;
  const inflight = useRef<Promise<void> | null>(null);
  const again = useRef(false);

  useEffect(() => {
    AsyncStorage.multiGet(["ourhome.lang", "ourhome.theme"]).then((pairs) => {
      const stored = Object.fromEntries(pairs);
      if (isLang(stored["ourhome.lang"])) setLangState(stored["ourhome.lang"]);
      if (isTheme(stored["ourhome.theme"])) {
        setThemeState(stored["ourhome.theme"]);
        colorScheme.set(stored["ourhome.theme"]);
      }
    });
  }, []);

  const applyLang = useCallback((next: Lang) => {
    setLangState(next);
    void AsyncStorage.setItem("ourhome.lang", next);
  }, []);
  const applyTheme = useCallback((next: ThemeChoice) => {
    setThemeState(next);
    colorScheme.set(next);
    void AsyncStorage.setItem("ourhome.theme", next);
  }, []);

  const load = useCallback(async () => {
    try {
      const now = today();
      setDay(now);
      const nextSnap = await getSnapshot();
      // Repeating rules may just have created bills; read them with the same answer.
      await saveShopping(nextSnap);
      setSnap(nextSnap);
      setTxs([]);
      setStatus("ready");
      const me = nextSnap.members.find((m) => m.userId === nextSnap.me);
      if (me && isLang(me.language)) applyLang(me.language);
      if (me && isTheme(me.theme)) applyTheme(me.theme);
    } catch (error) {
      if(userId){const cache=await cachedShopping(userId);if(cache)setSnap(cache);}
      setStatus((current) => (current === "ready" ? "ready" : error instanceof BackendUnavailableError ? "offline" : "error"));
    }
  }, [applyLang, applyTheme, userId]);

  const refresh = useCallback(async () => {
    if (inflight.current) {
      again.current = true;
      return inflight.current;
    }
    inflight.current = (async () => {
      do {
        again.current = false;
        await load();
      } while (again.current);
      inflight.current = null;
    })();
    return inflight.current;
  }, [load]);

  useEffect(() => {
    if (!userId) {
      void purgeShopping();
      setSnap(null);
      setTxs([]);
      setStatus("loading");
      return;
    }
    void flushShopping(userId).then(refresh);
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    void supabase.realtime.setAuth().then(() => {
      if (cancelled) return;
      channel = supabase
        .channel(`user:${userId}`, { config: { private: true } })
        .on("broadcast", { event: "household_changed" }, () => void refresh())
        .subscribe((state) => {
          if (state === "SUBSCRIBED") void refresh();
        });
    });
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void flushShopping(userId).then(refresh);
    });
    return () => {
      cancelled = true;
      sub.remove();
      if (channel) void supabase.removeChannel(channel);
    };
  }, [userId, refresh]);

  const value = useMemo<Store>(() => {
    const t = (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars);
    return {
      session,
      authLoading,
      lang,
      theme,
      t,
      setLang: (next) => {
        applyLang(next);
        if (userId) void updateProfile({ language: next }).catch(() => undefined);
      },
      setTheme: (next) => {
        applyTheme(next);
        if (userId) void updateProfile({ theme: next }).catch(() => undefined);
      },
      snap,
      txs,
      status,
      today: day,
      refresh,
      run: async (change, doneMessage) => {
        try {
          await change();
          await refresh();
          if (doneMessage) toast.show({ message: doneMessage });
          return true;
        } catch {
          await refresh();
          toast.show({ message: t("saveFailed"), symbol: "exclamationmark.triangle" });
          return false;
        }
      },
      patch: (change) => setSnap((current) => (current ? change(current) : current)),
      nameOf: (id) => snap?.members.find((m) => m.userId === id)?.displayName ?? "",
    };
  }, [session, authLoading, lang, theme, snap, txs, status, day, refresh, userId, applyLang, applyTheme, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const store = useContext(Ctx);
  if (!store) throw new Error("useStore outside StoreProvider");
  return store;
}

// The loaded household; screens render this only once the data is there.
export function useHome() {
  const store = useStore();
  if (!store.snap) throw new Error("household not loaded");
  return { ...store, snap: store.snap };
}

export function categoryName(t: Store["t"], c: { name: string; systemKey: string | null } | undefined): string {
  if (!c) return t("noCategory");
  if (c.name) return c.name;
  return c.systemKey ? translate_key(t, `c_${c.systemKey}`) : t("c_other");
}
export function listName(t: Store["t"], l: { name: string; systemKey: string | null }): string {
  if (l.name) return l.name;
  return l.systemKey ? translate_key(t, `l_${l.systemKey}`) : t("shopping");
}
// Looks a built-in name up by its stored key; an unknown key reads as itself.
export function translate_key(t: Store["t"], key: string): string {
  const out = t(key as Key);
  return out === undefined ? key : out;
}
