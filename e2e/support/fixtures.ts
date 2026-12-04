import { expect, test as base } from '@playwright/test';
import { SlasClient } from '../../api/support/auth.client';
import { CustomersClient, type RegistrationDetails } from '../../api/support/customers.client';
import { CheckoutPage } from './pages/checkout.page';
import { LoginPage } from './pages/login.page';
import { OrderHistoryPage } from './pages/order-history.page';
import { ProductPage } from './pages/product.page';
import { RegisterPage } from './pages/register.page';
import { accountMenuButton, handleConsent } from './site';
import { shopperAccount } from './test-data';

export { expect };

type Fixtures = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  productPage: ProductPage;
  checkoutPage: CheckoutPage;
  orderHistoryPage: OrderHistoryPage;
  registeredShopper: RegistrationDetails;
};

export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    await handleConsent(page);
    await use(page);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  orderHistoryPage: async ({ page }, use) => {
    await use(new OrderHistoryPage(page));
  },
  registeredShopper: async ({ request }, use) => {
    const shopper = shopperAccount('account');
    const guest = await new SlasClient(request).guestToken();
    const registration = await new CustomersClient(request).register(guest.access_token, shopper);
    expect(registration.status(), 'register a shopper for this test').toBe(200);
    await use(shopper);
  },
});

export const signedInTest = test.extend({
  page: async ({ page, registeredShopper }, use) => {
    await new LoginPage(page).loginWithPassword(
      registeredShopper.email,
      registeredShopper.password,
    );
    await expect(accountMenuButton(page)).toBeVisible({ timeout: 20_000 });
    await use(page);
  },
});
