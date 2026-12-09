import { openDetails } from '../../scripts/browser-actions.mjs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { catalogFixture } from '../fixtures/catalog';
test('workspace and impact have no serious accessibility violations', async ({ page }) => {
  await page.route('**/api/quotes', (route) => route.fulfill({ json: catalogFixture() }));
  await page.goto('/');
  const initial = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(initial.violations).toEqual([]);
  await openDetails(page, '#detailed-analysis');
  await page.getByTestId('load-etf-example').click();
  await page.getByTestId('compare-trade').click();
  await page.locator('#evidence > details > summary').click();
  const analyzed = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(analyzed.violations).toEqual([]);
});
test('keyboard focus and mobile controls remain usable', async ({ page }) => {
  await page.route('**/api/quotes', (route) => route.fulfill({ json: catalogFixture() }));
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to workspace' })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Skip to workspace' })).toBeInViewport();
  await openDetails(page, '#detailed-analysis');
  await page.getByTestId('load-etf-example').click();
  const remove = page.getByRole('button', { name: 'Remove NVDAX' });
  await remove.focus();
  // Activate keyboard modality; pointer-triggered programmatic focus intentionally
  // does not match :focus-visible in Chromium.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(remove).toBeFocused();
  await expect(remove).toBeInViewport();
  expect(await remove.evaluate((e) => getComputedStyle(e).outlineStyle)).not.toBe('none');
  const size = await remove.boundingBox();
  expect(size!.width).toBeGreaterThanOrEqual(44);
  expect(size!.height).toBeGreaterThanOrEqual(44);
  const tab = page.getByRole('tab', { name: 'By underlying asset' });
  await tab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'By issuer' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'By issuer' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});
