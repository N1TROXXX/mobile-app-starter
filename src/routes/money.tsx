import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { MoneyScreen } from "@/components/household/screens";
export const Route=createFileRoute("/money")({head:()=>({meta:[{title:"Money · OurHome"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"Money · OurHome"},{property:"og:description",content:"Your private household."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><MoneyScreen/></Shell>});
