import { defineConfig } from "@playwright/test";

const isCI = process.env["CI"] !== undefined;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  timeout: 15_000,
  expect: { timeout: 4_000 },
  use: { trace: "retain-on-failure" },
  projects: [
    { name: "extension", testIgnore: "speed.spec.ts" },
    // 時間を測るものは、ほかのテストの負荷が混ざらないよう、最後に 1 つずつ走らせる。
    {
      name: "speed",
      testMatch: "speed.spec.ts",
      fullyParallel: false,
      dependencies: ["extension"],
    },
  ],
});
