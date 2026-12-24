import { expect, test } from '@playwright/test';

const DRAFT_KEY = 'oriz-text:markdown-draft';

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    return url.hostname === '127.0.0.1' ? route.continue() : route.abort();
  });
});

test('markdown editor preserves an empty autosaved draft on reload', async ({ page }) => {
  await page.goto('/text/markdown-editor/', { waitUntil: 'domcontentloaded' });
  const input = page.getByTestId('md-input');
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), DRAFT_KEY)).toMatch(/# Welcome/);
  await input.fill('');
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), DRAFT_KEY)).toBe('');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(input).toHaveValue('');
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), DRAFT_KEY)).toBe('');
});

test('markdown editor loads the sample only when no draft exists', async ({ page }) => {
  await page.goto('/text/markdown-editor/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('md-input')).toHaveValue(/# Welcome/);
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), DRAFT_KEY)).toMatch(/# Welcome/);
});
