import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  // PGlite ships wasm + worker assets; pre-bundling breaks its loader.
  optimizeDeps: { exclude: ["@electric-sql/pglite"] },
  server: {
    port: 4340,
    strictPort: true,
    host: "127.0.0.1",
    proxy:
      mode === "http"
        ? { "/api": { target: "http://localhost:8787", changeOrigin: true } }
        : undefined,
  },
}));
