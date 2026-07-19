import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      ".tekmerion/**",
      "artifacts/**",
      "docs/**",
      "hackathon/**",
    ],
  },
  {
    ...js.configs.recommended,
    languageOptions: {
      globals: {
        Buffer: "readonly",
        console: "readonly",
        process: "readonly",
      },
    },
  },
  ...tseslint.configs.recommended,
);
