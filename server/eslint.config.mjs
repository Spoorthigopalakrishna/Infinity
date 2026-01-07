import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs}"],
    extends: [js.configs.recommended],
    languageOptions: {
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.jest
      }
    }
  },
  {
    files : ['eslint.config.mjs'],
    languageOptions: {
      sourceType: "module",
      globals: {
        ...globals.jest
      }
    }
  }
]);
