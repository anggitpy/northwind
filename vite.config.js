import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        dashboard: "index.html",
        users: "users.html",
        profile: "profile.html",
        settings: "settings.html",
        login: "login.html",
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
