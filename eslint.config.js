import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig(
  { ignores: ["dist", "demo/dist"] },
  js.configs.recommended,
  tseslint.configs.strict,
  jsxA11y.flatConfigs.strict,
  reactHooks.configs.flat["recommended-latest"],
  {
    rules: {
      "jsx-a11y/no-noninteractive-tabindex": ["error", { tags: [], roles: ["tabpanel", "group"] }],
      "jsx-a11y/no-noninteractive-element-to-interactive-role": [
        "error",
        { ul: ["tree"], li: ["treeitem"] },
      ],
    },
  },
  {
    files: ["demo/TableSection.tsx"],
    rules: { "react-hooks/incompatible-library": "off" },
  },
);
