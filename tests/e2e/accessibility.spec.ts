import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('workspace, search, holding dialog and documentation pass selected axe checks', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByTestId('build-portfolio').click();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByRole('combobox', { name: 'Token you own', exact: true }).click();
  await page.getByPlaceholder('Search tokens…').fill('Gold');
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Data & API', exact: true }).click();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});
test('keyboard entry and holding dialog restore focus', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to workspace' })).toBeFocused();
  const trigger = page.getByRole('button', { name: 'Edit PAXG', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Edit holding' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
