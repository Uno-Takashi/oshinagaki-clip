import type { Preview } from "@storybook/react-vite";

import { followSystemTheme } from "../src/styles/theme";

import "../src/styles/page.css";

followSystemTheme(document.documentElement);

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
};

export default preview;
