import { defineConfig } from "oxlint";

/** レイヤの依存方向。内側は外側を import しない（.specify/memory/constitution.md）。 */
const OUTER: Record<string, string[]> = {
  domain: ["application", "infrastructure", "components", "presentation"],
  application: ["infrastructure", "components", "presentation"],
  infrastructure: ["components", "presentation"],
  components: ["infrastructure", "presentation"],
};

const layerBoundaries = Object.entries(OUTER).map(([layer, forbidden]) => {
  const patterns = forbidden.map((target) => ({
    group: [`@/${target}`, `@/${target}/**`, `**/../${target}`, `**/../${target}/**`],
    message: `${layer}/ は ${target}/ を import しない（憲章の「技術の制約」）。`,
  }));
  return {
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": ["error" as const, { patterns }] satisfies [unknown, unknown],
    },
  };
});

export default defineConfig({
  plugins: ["typescript", "unicorn", "oxc", "react", "jsx-a11y", "import", "vitest"],
  env: { builtin: true, browser: true, webextensions: true },
  ignorePatterns: ["dist/**", "storybook-static/**"],
  rules: {
    eqeqeq: "error",
    "no-console": "error",
    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "error",
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    "typescript/consistent-type-imports": "error",
    "import/no-cycle": "error",
  },
  overrides: [
    // shadcn/ui の部品は、できるだけ配られたままにする。
    {
      files: ["src/components/ui/**"],
      rules: { "jsx-a11y/label-has-associated-control": "off" },
    },
    // Playwright の fixture の `use` は、React のものではない。
    { files: ["tests/e2e/**"], rules: { "react/rules-of-hooks": "off" } },
    ...layerBoundaries,
  ],
});
