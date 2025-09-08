import { defineConfig } from "vite";
import react from "@vitejs/plugin-react"; // or vue/svelte

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
});
