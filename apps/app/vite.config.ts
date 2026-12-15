import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(here, "src"),
      // The phrase book is shared with the AI on the server
      "@triage": path.resolve(here, "../api/src/triage"),
    },
  },
  server: { port: 5174, proxy: { "/api": `http://localhost:${process.env.API_PORT || 4100}` } },
});
