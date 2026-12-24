import { expect, type Page } from '@playwright/test';

export async function dismissSupport(page: Page) {
  const panel = page.getByRole('dialog', {name: /Support Veily/i});
  await expect(panel).toBeVisible();
  await expect.poll(() => panel.getByAltText('Scan to donate via UPI').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await panel.getByRole('button', {name: 'Done'}).click();
  await expect(panel).toBeHidden();
}
