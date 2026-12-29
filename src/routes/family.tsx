import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { FamilyScreen } from "@/components/household/screens";
export const Route=createFileRoute("/family")({head:()=>({meta:[{title:"Family · OurHome"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"Family · OurHome"},{property:"og:description",content:"Your private household."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><FamilyScreen/></Shell>});
