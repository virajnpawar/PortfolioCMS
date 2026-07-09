import next from "@portfolio/config/eslint/next";

export default [
  ...next,
  {
    ignores: [".next/**", "next-env.d.ts"],
  },
];
