import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  base: "./",
  plugins: [svelte()],
  server: {
    allowedHosts: ["708f1058-9294-4ab4-be01-63ab17bb6f97--3000.westus.adcproxy.io"],
  },
  build: {
    outDir: "dist",
  },
});
