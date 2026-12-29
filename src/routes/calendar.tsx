import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { CalendarScreen } from "@/components/household/screens";
export const Route=createFileRoute("/calendar")({head:()=>({meta:[{title:"Calendar · OurHome"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"Calendar · OurHome"},{property:"og:description",content:"Your private household."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><CalendarScreen/></Shell>});
