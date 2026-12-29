import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { ShoppingScreen } from "@/components/household/screens";
export const Route=createFileRoute("/shopping")({head:()=>({meta:[{title:"Shopping · OurHome"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"Shopping · OurHome"},{property:"og:description",content:"Your private household."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><ShoppingScreen/></Shell>});
