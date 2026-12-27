import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { componentProps } from "./demo/componentProps.ts";

export default defineConfig({
  plugins: [react(), componentProps()],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "index",
    },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@floating-ui\//],
      output: { banner: '"use client";' },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["test/setup.ts"],
    restoreMocks: true,
    alias: [{ find: /^pannacotta$/, replacement: `${import.meta.dirname}/src/index.ts` }],
  },
});
