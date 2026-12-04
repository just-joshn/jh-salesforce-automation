import { expect, signedInTest, test } from '../support/fixtures';
import { readAppConfig } from '../support/app-config';
import { addProductAndProceedToCheckout } from '../support/workflows';
import { buildPath, openPath } from '../support/site';
import {
  PICKUP_BILLING_ADDRESS,
  PRIMARY_ADDRESS,
  PRODUCTS,
  rejectedEmail,
  SECONDARY_ADDRESS,
  STORE_LOCATOR_ZIP,
  STORES,
  TEST_VISA,
  uniqueEmail,
} from '../support/test-data';

test.describe('E. Checkout', () => {
  test('E1 - Guest checkout — Ship to Address (Standard Delivery Purchase)', {
    tag: ['@critical', '@destructive', '@nightly'],
  }, async ({ page, productPage, checkoutPage }) => {
    await addProductAndProceedToCheckout(productPage, PRODUCTS.silkTie);
    await expect(checkoutPage.heading).toBeVisible();
    await checkoutPage.continueAsGuest(rejectedEmail('checkout'));
    await checkoutPage.fillShippingAddress(PRIMARY_ADDRESS);
    await checkoutPage.fillPayment(TEST_VISA);
    await test.step('A platform-rejected email fails at order placement with a graceful, in-place error', async () => {
      await checkoutPage.placeOrderButton.click();
      await expect(checkoutPage.placementError).toBeVisible();
      await expect(page).toHaveURL(buildPath('/checkout'));
      await expect(checkoutPage.placeOrderButton).toBeVisible();
    });
    const email = uniqueEmail('checkout');
    await test.step('Editing to a deliverable email preserves the rest of the order and succeeds', async () => {
      await checkoutPage.editContactInfo();
      await checkoutPage.continueAsGuest(email);
      await expect(page.getByRole('main')).toContainText(PRIMARY_ADDRESS.address);
    });
    const order = await checkoutPage.placeOrder();
    expect(order.status).toBe(200);
    await expect(checkoutPage.confirmation).toBeVisible();
    await expect(checkoutPage.orderNumber(order.orderNumber)).toBeVisible();
    await expect(page.getByText(email, { exact: true })).toBeVisible();
  });

  test('E2 - Guest checkout — Buy Online, Pick Up In Store', {
    tag: ['@critical', '@destructive', '@nightly'],
  }, async ({ page, productPage, checkoutPage }) => {
    await productPage.goto(PRODUCTS.hoopEarring);
    await productPage.selectColor(PRODUCTS.hoopEarring.color);
    await expect(productPage.color(PRODUCTS.hoopEarring.color)).toBeChecked();

    await test.step('Resolving a pickup store on the PDP enables the Pick Up in Store option', async () => {
      await productPage.choosePickUpInStore();
      const storeLocator = productPage.storePicker;
      await storeLocator.getByRole('combobox').selectOption({ label: 'United States' });
      await storeLocator
        .getByRole('textbox', { name: 'Enter postal code' })
        .fill(STORE_LOCATOR_ZIP);
      await storeLocator.getByRole('button', { name: 'Find', exact: true }).click();
      await expect(storeLocator.getByText(STORES.nearest.name, { exact: true })).toBeVisible();
      await productPage.selectPickupStore(STORES.nearest.id);
      await storeLocator.getByRole('button', { name: 'Close', exact: true }).click();

      await productPage.choosePickUpInStore();
      await expect(productPage.pickup).toBeChecked();
      await expect(
        page.getByRole('main').getByRole('button', { name: STORES.nearest.name, exact: true }),
      ).toBeVisible();
    });

    await productPage.addToCart();
    await productPage.proceedToCheckout();

    await checkoutPage.continueAsGuest(uniqueEmail('pickup'));
    await expect(page.getByRole('heading', { name: 'Pickup Address & Information' })).toBeVisible();
    await expect(page.getByText(STORES.nearest.name)).toBeVisible();

    await checkoutPage.fillPayment(TEST_VISA, PICKUP_BILLING_ADDRESS);
    const order = await checkoutPage.placeOrder();
    expect(order.status).toBe(200);

    await expect(checkoutPage.confirmation).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pickup Details' })).toBeVisible();
    await expect(page.getByText(STORES.nearest.name)).toBeVisible();
    await expect(page.getByText('Free').or(page.getByText(/[$£]0\.00/))).toBeVisible();
  });

  test('E3 - Multi-Shipment Checkout (split delivery to two addresses)', {
    tag: ['@critical', '@destructive', '@nightly'],
  }, async ({ page, productPage, checkoutPage }) => {
    await openPath(page, '');
    const config = await readAppConfig(page);
    expect(config.multishipEnabled).toBe(true);

    await productPage.goto(PRODUCTS.hoopEarring);
    await productPage.selectColor(PRODUCTS.hoopEarring.color);
    await productPage.addToCart();
    await productPage.addedToCart.getByRole('button', { name: 'Close' }).click();

    await productPage.goto(PRODUCTS.silkTie);
    await productPage.selectColor(PRODUCTS.silkTie.color);
    await productPage.addToCart();
    await productPage.proceedToCheckout();

    await checkoutPage.continueAsGuest(uniqueEmail('multiship'));
    await checkoutPage.shipToMultipleAddresses();

    await test.step('Each line item gets its own delivery address', async () => {
      await checkoutPage.addMultiShipDeliveryAddress(PRODUCTS.hoopEarring.name, PRIMARY_ADDRESS);
      await checkoutPage.addMultiShipDeliveryAddress(PRODUCTS.silkTie.name, SECONDARY_ADDRESS);
    });

    await checkoutPage.continueWithSelectedDeliveryAddresses();
    await checkoutPage.continueToPaymentIfPrompted();

    await checkoutPage.fillPayment(TEST_VISA);
    const order = await checkoutPage.placeOrder();
    expect(order.status).toBe(200);
    await expect(checkoutPage.confirmation).toBeVisible();

    const confirmationTimeout = 30_000;
    await expect(page.getByRole('heading', { name: 'Delivery 1' })).toBeVisible({
      timeout: confirmationTimeout,
    });
    await expect(page.getByRole('heading', { name: 'Delivery 2' })).toBeVisible({
      timeout: confirmationTimeout,
    });
    await expect(page.getByRole('main')).toContainText(SECONDARY_ADDRESS.address);
  });

  signedInTest(
    'E4 - Signed-in checkout (contact info pre-authenticated)',
    {
      tag: ['@critical', '@destructive', '@nightly'],
    },
    async ({ productPage, checkoutPage, orderHistoryPage }) => {
      await addProductAndProceedToCheckout(productPage, PRODUCTS.hoopEarring);
      await expect(checkoutPage.contactInfo).toBeVisible();
      await expect(checkoutPage.signOut).toBeVisible();
      await expect(checkoutPage.guestCheckout).toBeHidden();

      const order = await checkoutPage.completeFromShippingStep(PRIMARY_ADDRESS, TEST_VISA);
      expect(order.status).toBe(200);
      await expect(checkoutPage.confirmation).toBeVisible();
      await expect(checkoutPage.orderNumber(order.orderNumber)).toBeVisible();

      await orderHistoryPage.goto();
      await expect(orderHistoryPage.orderNumber(order.orderNumber)).toBeVisible();
    },
  );
});
