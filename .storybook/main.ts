import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  viteFinal: async (viteConfig) => {
    const { mergeConfig } = await import("vite");
    // `@/*` は tsconfig.json の `paths` から読む。
    return mergeConfig(viteConfig, { resolve: { tsconfigPaths: true } });
  },
};

export default config;
