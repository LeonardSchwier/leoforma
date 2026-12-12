import js from "@eslint/js";
import tseslint from "typescript-eslint";
import factory from "agentic-pdlc/eslint";

export default tseslint.config(
  { ignores: ["dist/", "_site/", "node_modules/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: { console: "readonly", process: "readonly", URL: "readonly" },
    },
  },
  ...factory({ timerModules: ["src/components/scheduler.ts"], effectModules: ["src/components/hooks.ts"] }),
);
