import globals from "globals";
import base from "./base.mjs";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...base,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      // Server code logs intentionally; require an explicit disable directive so
      // stray debug logs still surface in review.
      "no-console": "warn",
    },
  },
];
