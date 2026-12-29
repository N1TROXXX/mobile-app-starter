// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { VitePWA } from "vite-plugin-pwa";
import { apiContractPlugin } from "./scripts/api-contract";

export default defineConfig({
  vite: { plugins: [apiContractPlugin(),VitePWA({outDir:"dist/client",injectRegister:null,registerType:"prompt",manifest:false,devOptions:{enabled:false},includeAssets:["offline.html","icon-192.png","icon-512.png","favicon.svg"],workbox:{navigateFallback:null,globPatterns:["**/*.{js,css,woff2,png,svg,html}"],runtimeCaching:[{urlPattern:({request,url})=>request.mode==="navigate"&&!url.pathname.startsWith("/api/")&&!url.pathname.startsWith("/~oauth"),handler:"NetworkFirst"},{urlPattern:({url})=>url.origin===self.location.origin&&url.pathname.startsWith("/assets/"),handler:"CacheFirst"}],skipWaiting:false,clientsClaim:true}})] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
