/** @param {import('@playwright/test').Page} page */
export async function openDetails(page, selector) {
  if (!(await page.locator(selector).evaluate((element) => element.open))) {
    await page.locator(`${selector} > summary`).click();
  }
}
/** @param {import('@playwright/test').Page} page */
export async function chooseToken(page, label, symbol) {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await page.getByPlaceholder('Search token, asset or issuer…').fill(symbol);
  await page
    .getByRole('option')
    .filter({ has: page.getByText(symbol, { exact: true }) })
    .click();
}
