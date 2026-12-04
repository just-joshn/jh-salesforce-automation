import { expect, test } from '@playwright/test';
import { openMain } from '../support/site';
import { PRODUCTS } from '../support/test-data';

const screenshotOptions = { fullPage: true };

const cartBreakpoints = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
] as const;

test.describe('Storefront visual regression', { tag: ['@nightly', '@visual'] }, () => {
  test.skip(process.platform !== 'linux', 'Visual snapshots use the pinned Linux Playwright image');

  test('home layout', async ({ page }) => {
    await openMain(page);
    await expect(page).toHaveScreenshot('home.png', {
      ...screenshotOptions,
      mask: [page.getByText(/© \d{4} Salesforce/)],
    });
  });

  test('search results layout', async ({ page }) => {
    await openMain(page, '/search?q=tie');
    await expect(
      page.getByRole('heading', { level: 1, name: 'tie', exact: true }).filter({ visible: true }),
    ).toBeVisible();
    await expect(page).toHaveScreenshot('search-results.png', screenshotOptions);
  });

  test('product detail layout', async ({ page }) => {
    await openMain(page, `/product/${PRODUCTS.hoopEarring.id}`);
    const heading = page
      .getByRole('heading', { level: 2, name: PRODUCTS.hoopEarring.name, exact: true })
      .filter({ visible: true });
    await expect(heading).toBeVisible();
    await expect(heading).toHaveScreenshot('product-detail-title.png');
  });

  for (const breakpoint of cartBreakpoints) {
    test(`cart layout at ${breakpoint.name}`, async ({ page }) => {
      await page.setViewportSize({ width: breakpoint.width, height: breakpoint.height });
      await openMain(page, '/cart');
      await expect(page).toHaveScreenshot(`cart-${breakpoint.name}.png`, screenshotOptions);
    });
  }
});
