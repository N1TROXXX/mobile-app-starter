import {createFileRoute} from "@tanstack/react-router";
import {z} from "zod/v4";
import {apiGet,apiHandlers} from "@/lib/api-route";
export const Route=createFileRoute("/api/public/app-links")({server:{handlers:apiHandlers(apiGet({name:"getAppLinks",public:true,output:z.object({resetPasswordUrl:z.string(),homeUrl:z.string()}),handler:({request})=>{const origin=process.env["LOVABLE_SITE_URL"]||new URL(request.url).origin;return {resetPasswordUrl:origin+"/reset-password",homeUrl:origin};}}))}});
