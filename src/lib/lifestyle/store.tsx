import { createContext, useContext, useEffect, useCallback, useState, type ReactNode } from "react";
import { useHousehold } from "@/lib/household/store";
import { operation } from "@/lib/household/api";
import type { LifestyleType } from "./schema";
const C = createContext<{
  data: LifestyleType | null;
  refresh: () => Promise<void>;
  error: boolean;
} | null>(null);
export function LifestyleProvider({ children }: { children: ReactNode }) {
  const { snap } = useHousehold();
  const [data, setData] = useState<LifestyleType | null>(null),
    [error, setError] = useState(false);
  const refresh = useCallback(async () => {
    try {
      setData(await operation<LifestyleType>("getLifestyle"));
      setError(false);
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => {
    if (snap) void refresh();
    else setData(null);
  }, [snap, refresh]);
  return <C.Provider value={{ data, refresh, error }}>{children}</C.Provider>;
}
export function useLifestyle() {
  const c = useContext(C);
  if (!c) throw new Error("Lifestyle provider missing");
  return c;
}
