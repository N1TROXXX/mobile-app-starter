import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/household/shell";
import { TasksScreen } from "@/components/household/screens";
export const Route=createFileRoute("/tasks")({head:()=>({meta:[{title:"Tasks · OurHome"},{name:"description",content:"Your private household, in one quiet place."},{property:"og:title",content:"Tasks · OurHome"},{property:"og:description",content:"Your private household."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <Shell><TasksScreen/></Shell>});
