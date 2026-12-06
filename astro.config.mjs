import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";

const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://laila-rahmad.vercel.app");

export default defineConfig({
  site: siteUrl,
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()],
  },
});
