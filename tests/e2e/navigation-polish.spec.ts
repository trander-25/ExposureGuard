import { test, expect } from '@playwright/test';
test('Add asset token chooser stays visible and selectable in short and narrow viewports', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await expect(page.locator('body')).not.toContainText('Scroll to view all');
  await expect(page.locator('body')).not.toContainText('Preset allocations');
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [390, 500],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.getByTestId('build-portfolio').click();
    await page.getByRole('combobox', { name: 'Token you own', exact: true }).click();
    const popup = page.locator('.asset-popover');
    await expect(popup).toBeVisible();
    const box = await popup.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(height + 1);
    const list = page.locator('[data-slot="command-list"]');
    expect(await list.evaluate((e) => e.clientHeight)).toBeGreaterThan(height < 450 ? 70 : 180);
    const first = popup.getByRole('option').first();
    await expect(first).toBeInViewport({ ratio: 1 });
    expect(
      await first.evaluate((e) => {
        const r = e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }),
    ).toBe(true);
    await first.click();
    await expect(popup).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Add asset', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
  }
});
test('every methodology section is reachable below sticky navigation with correct active state', async ({
  page,
}) => {
  const ids = [
    'dimensions',
    'valuation',
    'simulation',
    'concentration',
    'coverage',
    'initial',
    'limitations',
  ];
  await page.goto('/methodology');
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 });
    for (const id of ids) {
      if (width > 900) await page.locator(`.document-nav-links a[href="#${id}"]`).click();
      else {
        await page.getByLabel('Jump to section').focus();
        await page.getByLabel('Jump to section').selectOption(id);
      }
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      const heading = page.locator(`#${id}>h2`);
      await expect(heading).toBeInViewport({ ratio: 1 });
      const header = await page.locator('.product-header').boundingBox();
      const nav = await page.locator('.document-nav').boundingBox();
      const target = await heading.boundingBox();
      expect(target!.y).toBeGreaterThanOrEqual(
        (width > 900 ? header!.y + header!.height : nav!.y + nav!.height) - 1,
      );
      if (width > 900)
        await expect(page.locator(`.document-nav-links a[href="#${id}"]`)).toHaveAttribute(
          'aria-current',
          'location',
        );
      else await expect(page.getByLabel('Jump to section')).toHaveValue(id);
      expect(
        await page
          .locator('.product-header')
          .evaluate((e) => Math.abs(e.getBoundingClientRect().top)),
      ).toBeLessThan(1);
    }
  }
  await page.getByRole('link', { name: 'Portfolio', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Portfolio overview' })).toBeVisible();
});
