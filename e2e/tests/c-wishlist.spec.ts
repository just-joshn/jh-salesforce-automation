import { expect, signedInTest as test } from '../support/fixtures';
import { openPath } from '../support/site';
import { PRODUCTS } from '../support/test-data';

const colorLabel = new RegExp(`Colou?r: ${PRODUCTS.hoopEarring.color}`);

test.describe('C. Wishlist', () => {
  test('C3 - Copy a wishlist item to cart', { tag: ['@destructive', '@nightly'] }, async ({
    page,
    productPage,
  }) => {
    const productName = PRODUCTS.hoopEarring.name;
    const main = page.getByRole('main');
    const product = main.getByText(productName, { exact: true });
    const quantity = main.getByRole('spinbutton', { name: 'Quantity' });
    const cartItemCount = (count: number) =>
      page.getByRole('button', { name: `My cart, number of items: ${count}`, exact: true });

    await test.step('Save the earring to a new shopper’s wishlist', async () => {
      await productPage.goto(PRODUCTS.hoopEarring);
      await expect(cartItemCount(0)).toBeVisible();
      await productPage.addToWishlist();
      await expect(page.getByText('1 item added to wishlist')).toBeVisible();
    });

    await test.step('Copying the earring to the cart leaves the wishlist item in place', async () => {
      await openPath(page, '/account/wishlist');
      await expect(product).toBeVisible();
      await main.getByRole('button', { name: /^Add .+ to cart$/i }).click();
      await expect(cartItemCount(1)).toBeVisible({ timeout: 20_000 });
      await openPath(page, '/account/wishlist');
      await expect(product).toBeVisible();
      await expect(quantity).toHaveValue('1');
    });

    await test.step('The cart contains the same product and quantity', async () => {
      await openPath(page, '/cart');
      await expect(main.getByRole('heading', { name: 'Cart (1 item)' })).toBeVisible();
      await expect(product).toBeVisible();
      await expect(main.getByText(colorLabel)).toBeVisible();
      await expect(quantity).toHaveValue('1');
    });
  });
});
