import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import keystatic from "@keystatic/astro";
import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
  site: "https://aziznabil.vercel.app",
  output: "static",
  adapter: vercel({
    webAnalytics: {
      enabled: true,
    },
  }),
  integrations: [react(), keystatic()],
});
