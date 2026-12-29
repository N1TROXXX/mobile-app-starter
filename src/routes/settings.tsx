import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { SettingsScreen } from "@/components/household/screens";
export const Route=createFileRoute("/settings")({head:()=>({meta:[{title:"Settings · OurHome"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"Settings · OurHome"},{property:"og:description",content:"Your private household."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><SettingsScreen/></Shell>});
