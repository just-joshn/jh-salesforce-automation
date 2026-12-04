import { expect, test } from '../support/fixtures';
import { accountMenuButton, openPath } from '../support/site';
import { PRODUCTS } from '../support/test-data';

test.describe('D. Cart', () => {
  test('D2 - Guest cart merges into account cart on login', {
    tag: ['@destructive', '@nightly'],
  }, async ({ page, registeredShopper, productPage, loginPage }) => {
    await productPage.goto(PRODUCTS.hoopEarring);
    await test.step('A guest adds the earring to the cart', async () => {
      await expect(accountMenuButton(page)).toBeHidden();
      await productPage.addToCart();
      await productPage.addedToCart.getByRole('link', { name: 'View Cart' }).click();
      await expect(page.getByRole('heading', { name: 'Cart (1 item)' })).toBeVisible();
    });

    await test.step('The earring stays in the cart after sign-in', async () => {
      await loginPage.loginWithPassword(registeredShopper.email, registeredShopper.password);
      await expect(accountMenuButton(page)).toBeVisible({ timeout: 20_000 });
      await openPath(page, '/cart');
      await expect(page.getByRole('heading', { name: 'Cart (1 item)' })).toBeVisible();
      await expect(
        page.getByRole('main').getByText(PRODUCTS.hoopEarring.name, { exact: true }),
      ).toBeVisible();
    });
  });
});
