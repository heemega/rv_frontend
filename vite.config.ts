import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  assetsInclude: ["**/*.JPG"],
  resolve: {
    alias: {
      // Alias the node-only module to a browser shim
      "node:async_hooks": path.resolve(__dirname, "src/shims/async_hooks_shim.ts"),
    },
  },
});
