import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { DocumentsScreen } from "@/components/household/screens";
export const Route=createFileRoute("/documents")({head:()=>({meta:[{title:"Documents · OurHome"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"Documents · OurHome"},{property:"og:description",content:"Your private household."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><DocumentsScreen/></Shell>});
