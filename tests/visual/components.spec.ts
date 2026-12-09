import { expect, test } from "@playwright/test";

const stories = [
  "components-bookcover--blue",
  "components-bookcover--compact",
  "components-statusbadge--want",
  "components-statusbadge--reading",
  "components-statusbadge--done",
  "components-bookcard--in-catalog",
  "components-bookcard--in-library",
  "components-statepanel--loading",
  "components-statepanel--error-state",
  "components-statepanel--empty",
];

for (const storyId of stories) {
  test(`storybook: ${storyId}`, async ({ page }) => {
    await page.goto(`/iframe.html?id=${storyId}&viewMode=story`);
    await page.locator("#storybook-root").waitFor();
    await expect(page).toHaveScreenshot(`${storyId}.png`, {
      maxDiffPixelRatio: 0.02,
    });
  });
}
