import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Relative asset paths: the build works wherever the backend serves it (web
  // root or a subfolder like /booth/). Hash routing keeps the page path fixed,
  // so relative URLs always resolve against the same folder.
  base: "./",
});
