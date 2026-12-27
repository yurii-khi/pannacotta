import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { componentProps } from "./componentProps.ts";

export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  plugins: [react(), tailwindcss(), componentProps()],
  resolve: {
    alias: [{ find: /^pannacotta$/, replacement: `${import.meta.dirname}/../src/index.ts` }],
  },
  build: {
    rolldownOptions: {
      input: {
        main: `${import.meta.dirname}/index.html`,
        dashboard: `${import.meta.dirname}/dashboard.html`,
        desk: `${import.meta.dirname}/desk.html`,
        inspect: `${import.meta.dirname}/inspect.html`,
      },
    },
  },
});
