import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api/tasks": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
  base: "/Teamboard/",
  test: {
    include: ["tests/**/*.{test,spec}.{js,jsx,ts,tsx}"],
  },
})
