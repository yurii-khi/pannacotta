import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { reference } from "./docs/reference.ts";

export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  plugins: [react(), tailwindcss(), reference(`${import.meta.dirname}/..`)],
  resolve: {
    alias: [{ find: /^pannacotta$/, replacement: `${import.meta.dirname}/../src/index.ts` }],
  },
  build: {
    rolldownOptions: {
      input: {
        main: `${import.meta.dirname}/index.html`,
        dashboard: `${import.meta.dirname}/dashboard.html`,
        docs: `${import.meta.dirname}/docs.html`,
      },
    },
  },
});
