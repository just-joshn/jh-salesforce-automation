import { expect, test } from '../support/fixtures';
import { headerSearchBox, openPath } from '../support/site';

test.describe('A. Discovery & Browse', { tag: '@discovery' }, () => {
  test('A1 - Search for a product by keyword', { tag: ['@critical', '@smoke'] }, async ({
    page,
  }) => {
    await openPath(page, '');
    const searchBox = headerSearchBox(page);

    await test.step('A matching query shows a category suggestion', async () => {
      await searchBox.fill('tie');
      await expect(page.getByRole('button', { name: 'Ties', exact: true })).toBeVisible();
    });

    await test.step('Submitting the query lands on a results page with a count heading', async () => {
      await searchBox.press('Enter');
      await expect(page).toHaveURL(
        (url) => url.pathname.endsWith('/search') && url.searchParams.get('q') === 'tie',
      );
      await expect(
        page.getByRole('heading', { level: 1 }).filter({ hasText: /\([1-9][\d,]*\)/ }),
      ).toBeVisible();
    });

    await test.step('A query with no matches degrades gracefully instead of breaking', async () => {
      await searchBox.fill('zzzz-cuj-no-match-xyz');
      await searchBox.press('Enter');
      await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'zzzz-cuj-no-match-xyz');
      await expect(
        page.getByRole('heading', { level: 1 }).filter({ hasText: '(0)' }),
      ).toBeVisible();
    });
  });
});
