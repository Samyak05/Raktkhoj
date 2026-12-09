import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// API_PROXY_TARGET (set in compose) lets the dev server forward /api/* to the backend, so a
// single public URL (e.g. a tunnel) serves both the app and the API. Use VITE_API_URL=/api with it.
const target = process.env.API_PROXY_TARGET;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: [".trycloudflare.com"],
    proxy: target ? { "/api": { target, changeOrigin: true, rewrite: (p) => p.replace(/^\/api/, "") } } : undefined,
  },
});
