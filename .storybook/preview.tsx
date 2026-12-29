import type { Preview } from "@storybook/react-vite";
import { useLayoutEffect } from "react";

import { MessagesContext } from "../src/components/useMessages";
import { messagesFor } from "../src/domain/i18n";
import { type LanguageSetting, LANGUAGES, type ThemeSetting } from "../src/domain/settings";
import { followTheme } from "../src/styles/theme";

import "../src/styles/page.css";

/** 配色と言語は、上のツールバーで切り替える。 */
const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
  globalTypes: {
    theme: {
      description: "配色",
      toolbar: { icon: "mirror", items: ["system", "light", "dark"], dynamicTitle: true },
    },
    language: {
      description: "言語",
      toolbar: {
        icon: "globe",
        items: Object.entries(LANGUAGES).map(([value, title]) => ({ value, title })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "system", language: "ja" },
  decorators: [
    (Story, { globals }) => {
      const theme = globals["theme"] as ThemeSetting;
      useLayoutEffect(() => followTheme(document.documentElement, theme), [theme]);
      return (
        <MessagesContext value={messagesFor(globals["language"] as LanguageSetting, "ja")}>
          <Story />
        </MessagesContext>
      );
    },
  ],
};

export default preview;
