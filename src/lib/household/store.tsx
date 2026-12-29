import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { z } from "zod/v4";
import type { Snapshot as Shape, Transaction as TxShape } from "@/lib/api-schemas/ourhome";
import { operation } from "./api";
import { translate, type Lang, type Key } from "./i18n";
import {saveShopping,readShopping,flushShopping,applyOutbox,purgeShopping} from "@/lib/lifestyle/offline";
import { today } from "./time";
export type Snapshot = z.infer<typeof Shape>;
export type Tx = z.infer<typeof TxShape>;
type Context = {session:Session|null; loading:boolean; snap:Snapshot|null; txs:Tx[]; error:boolean; lang:Lang; theme:"light"|"dark"|"system"; t:(k:Key,v?:Record<string,string|number>)=>string; setLang:(v:Lang)=>void; setTheme:(v:"light"|"dark"|"system")=>void; refresh:()=>Promise<void>; run:(name:string,input?:Record<string,unknown>)=>Promise<boolean>};
const C=createContext<Context|null>(null);
export function Provider({children}:{children:ReactNode}) {
 const [session,setSession]=useState<Session|null>(null), [loading,setLoading]=useState(true), [snap,setSnap]=useState<Snapshot|null>(null), [txs,setTxs]=useState<Tx[]>([]), [error,setError]=useState(false), [lang,language]=useState<Lang>("en"), [theme,appearance]=useState<"light"|"dark"|"system">("system");
 useEffect(()=>{const sub=supabase.auth.onAuthStateChange((_event,s)=>{setSession(s);setLoading(false);if(!s){setSnap(null);setTxs([]);purgeShopping();}});void supabase.auth.getSession().then(({data})=>{setSession(data.session);setLoading(false);});return ()=>sub.data.subscription.unsubscribe();},[]);
 useEffect(()=>{const stored=localStorage.getItem("ourhome.lang");if(stored==="sv"||stored==="ka")language(stored);const th=localStorage.getItem("ourhome.theme");if(th==="dark"||th==="light")appearance(th);},[]);
 useEffect(()=>{const media=window.matchMedia("(prefers-color-scheme: dark)");const apply=()=>document.documentElement.classList.toggle("dark",theme==="dark"||(theme==="system"&&media.matches));apply();media.addEventListener("change",apply);return()=>media.removeEventListener("change",apply);},[theme]);
 const refresh=useCallback(async()=>{try{const s=await operation<Snapshot>("getSnapshot");saveShopping(s);setSnap(applyOutbox(s));setTxs([]);setError(false);const me=s.members.find(m=>m.userId===s.me);if(me){if(me.language==="en"||me.language==="sv"||me.language==="ka")language(me.language);if(me.theme==="light"||me.theme==="dark"||me.theme==="system")appearance(me.theme);}}catch{const {data}=await supabase.auth.getSession();const cached=data.session?readShopping(data.session.user.id):null;if(cached)setSnap(applyOutbox(cached));setError(!cached);}},[]);
 useEffect(()=>{if(!session)return;void flushShopping(session.user.id).then(refresh);let channel:ReturnType<typeof supabase.channel>|null=null;void supabase.realtime.setAuth().then(()=>{channel=supabase.channel(`user:${session.user.id}`,{config:{private:true}}).on("broadcast",{event:"household_changed"},()=>void refresh()).subscribe(s=>{if(s==="SUBSCRIBED")void refresh();});});const focus=()=>{if(document.visibilityState==="visible")void refresh();};const online=()=>void flushShopping(session.user.id).then(refresh);window.addEventListener("online",online);document.addEventListener("visibilitychange",focus);return()=>{if(channel)void supabase.removeChannel(channel);document.removeEventListener("visibilitychange",focus);window.removeEventListener("online",online);};},[session?.user.id,refresh]);
 const value=useMemo<Context>(()=>({session,loading,snap,txs,error,lang,theme,t:(k,v)=>translate(lang,k,v),setLang:v=>{language(v);localStorage.setItem("ourhome.lang",v);if(session)void operation("updateProfile",{language:v});},setTheme:v=>{appearance(v);localStorage.setItem("ourhome.theme",v);if(session)void operation("updateProfile",{theme:v});},refresh,run:async(name,input={})=>{try{await operation(name,input);await refresh();return true;}catch{toast.error(translate(lang,"saveFailed"));return false;}}}),[session,loading,snap,txs,error,lang,theme,refresh]);
 return <C.Provider value={value}>{children}</C.Provider>;
}
export function useHousehold(){const c=useContext(C);if(!c)throw new Error("Missing household provider");return c;}
export function catName(t:Context["t"],c:Snapshot["categories"][number]|undefined){return c?c.name||(c.systemKey?t(`c_${c.systemKey}` as Key):t("c_other")):t("noCategory");}
export function listName(t:Context["t"],l:Snapshot["lists"][number]){return l.name||(l.systemKey?t(`l_${l.systemKey}` as Key):t("shopping"));}
