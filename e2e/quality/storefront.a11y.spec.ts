import { assertNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { headerSearchBox, openMain } from '../support/site';
import { PRODUCTS } from '../support/test-data';

const pages = [
  { name: 'home', path: '' },
  { name: 'search results', path: '/search?q=tie' },
  { name: 'product detail', path: `/product/${PRODUCTS.hoopEarring.id}` },
  { name: 'empty cart', path: '/cart' },
] as const;

test.describe('Storefront accessibility', { tag: ['@nightly', '@a11y'] }, () => {
  for (const pageCase of pages) {
    test(`${pageCase.name} has no WCAG violations`, async ({ page, makeAxeBuilder }, testInfo) => {
      await openMain(page, pageCase.path);
      await assertNoA11yViolations(makeAxeBuilder, testInfo);
    });
  }

  test('header search is keyboard operable', async ({ page }) => {
    await openMain(page);
    const searchBox = headerSearchBox(page);

    await searchBox.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(searchBox).toBeFocused();
    await page.keyboard.type('tie');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(
      (url) => url.pathname.endsWith('/search') && url.searchParams.get('q') === 'tie',
    );
    await expect(
      page.getByRole('main').getByRole('heading', { level: 1, name: 'tie', exact: true }),
    ).toBeVisible();
  });
});
