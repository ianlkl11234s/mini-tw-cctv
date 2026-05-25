import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 獨立小站，port 3722（母專案 mini-taiwan-pulse 用 3721）
export default defineConfig({
  plugins: [react()],
  server: { port: 3722, host: true },
});
