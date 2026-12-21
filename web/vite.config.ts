import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // In development the site asks its own address for /api/..., and Vite passes those requests
  // on to the API (uvicorn api.main:app). A phone on the same Wi-Fi then reaches the API too.
  server: { proxy: { "/api": "http://localhost:8000" } },
  test: { environment: "jsdom" }, // a pretend browser, so tests can render pages
});
