import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { HomeScreen } from "@/components/household/screens";
export const Route=createFileRoute("/")({head:()=>({meta:[{title:"OurHome · Your household"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"OurHome"},{property:"og:description",content:"Your private household, in one quiet place."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><HomeScreen/></Shell>});
