import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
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
    alias: [{ find: /^pannacotta$/, replacement: `${import.meta.dirname}/src/index.ts` }],
    environment: "jsdom",
    globals: true,
    setupFiles: ["test/setup.ts"],
    restoreMocks: true,
  },
});
