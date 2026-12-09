import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  // Корневой vite.config задаёт base для GitHub Pages — Storybook его сбрасывает.
  viteFinal: async (config) => ({ ...config, base: "/" }),
};

export default config;
