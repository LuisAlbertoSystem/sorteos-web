import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En desarrollo, Vite pasa /api y /uploads al backend local: mismo origen que en producción.
const backend = globalThis.process?.env?.VITE_BACKEND || "http://localhost:8080";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": backend,
      "/uploads": backend,
    },
  },
  test: { environment: "node" },
});
