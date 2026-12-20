import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" keeps every asset path relative, so the site works at
// https://<user>.github.io/<repo>/ and on any custom domain without changes.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { target: "es2020", assetsInlineLimit: 0 },
});
