import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { rmSync } from "node:fs";

// Source lives in web/. The build is written to the repository root so that
// GitHub Pages ("Deploy from a branch", main, / root) serves it with no extra settings.
// base "./" keeps asset paths relative, so it works at /<repo>/ and on a custom domain.
export default defineConfig({
  root: "web",
  base: "./",
  plugins: [
    react(),
    { name: "clean-old-assets", apply: "build", buildStart() { rmSync(new URL("./assets", import.meta.url), { recursive: true, force: true }); } },
  ],
  build: { outDir: "..", emptyOutDir: false, assetsDir: "assets", target: "es2020", assetsInlineLimit: 0 },
});
