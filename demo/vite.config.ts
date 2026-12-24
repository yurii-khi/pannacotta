import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      input: {
        main: `${import.meta.dirname}/index.html`,
        dashboard: `${import.meta.dirname}/dashboard.html`,
        house: `${import.meta.dirname}/house.html`,
      },
    },
  },
});
