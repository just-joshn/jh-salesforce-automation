import type { Page } from '@playwright/test';
import { expect, signedInTest, test } from '../support/fixtures';
import { readAppConfig } from '../support/app-config';
import { resolveTarget } from '../../support/targets';
import { accountMenuButton, buildPath, openPath } from '../support/site';
import { placeSignedInOrder } from '../support/workflows';
import { rejectedEmail, shopperAccount, uniqueEmail } from '../support/test-data';

const target = resolveTarget();

function customersEndpointResponse(page: Page, email: string) {
  return page.waitForResponse((res) => {
    if (!res.url().includes('/customers') || res.request().method() !== 'POST') {
      return false;
    }
    return (res.request().postData() ?? '').includes(email);
  });
}

test.describe('B. Account Lifecycle', () => {
  test('B1 - Register a new account', { tag: ['@critical', '@destructive', '@nightly'] }, async ({
    page,
    registerPage,
  }) => {
    const badEmail = rejectedEmail('reg-invalid');
    const shopper = shopperAccount('reg-valid');
    await test.step('An email the platform rejects keeps the shopper on the form with an inline error', async () => {
      const [response] = await Promise.all([
        customersEndpointResponse(page, badEmail),
        registerPage.register({ ...shopper, email: badEmail }),
      ]);
      expect(response.status()).toBe(400);
      await expect(registerPage.alert).toBeVisible();
      await expect(registerPage.firstName).toBeVisible();
    });

    await test.step('A deliverable-looking email succeeds and lands on an authenticated /account', async () => {
      const [response] = await Promise.all([
        customersEndpointResponse(page, shopper.email),
        registerPage.submit(shopper),
      ]);
      expect(response.status()).toBe(200);
      await expect(page).toHaveURL(buildPath('/account'));
      await expect(page.getByRole('heading', { name: 'My Account', level: 1 })).toBeVisible();
      await expect(accountMenuButton(page)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Log Out' })).toBeVisible();
    });
  });

  test('B2 - Sign in with password (valid and invalid)', {
    tag: ['@critical', '@destructive', '@nightly'],
  }, async ({ page, registeredShopper, loginPage }) => {
    const { email, password } = registeredShopper;

    await test.step('Wrong credentials show an inline alert and do not redirect', async () => {
      await loginPage.loginWithPassword(email, 'DefinitelyWrongPassword!1');
      await expect(loginPage.alert).toContainText(/something went wrong/i);
      await expect(page).toHaveURL(/\/login/);
    });

    await test.step('Correct credentials redirect to /account', async () => {
      await loginPage.loginWithPassword(email, password);
      await expect(page).toHaveURL(buildPath('/account'));
      await expect(accountMenuButton(page)).toBeVisible({ timeout: 20_000 });
    });
  });

  test(
    'B3 - Passwordless (email one-time code) login',
    { tag: ['@boundary', '@destructive', '@nightly'] },
    async ({ page, loginPage }, testInfo) => {
      await openPath(page, '');
      const config = await readAppConfig(page);
      expect(config.login.passwordless.enabled).toBe(true);
      expect(config.login.passwordless.mode).toBe('email');

      await loginPage.requestPasswordlessCode(uniqueEmail('otp'));
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByText(/confirm it.s you/i)).toBeVisible();

      const firstDigit = loginPage.codeInputs.first();
      await expect(firstDigit).toBeEditable();
      const codeLength = await loginPage.codeInputs.count();
      const invalidCode = '1234567890'.repeat(Math.ceil(codeLength / 10)).slice(0, codeLength);

      const [tokenResponse] = await Promise.all([
        page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname.endsWith('/oauth2/passwordless/token') &&
            response.request().method() === 'POST',
        ),
        loginPage.enterOneTimeCode(invalidCode),
      ]);
      expect(tokenResponse.status()).toBe(401);
      await expect(firstDigit).toBeEditable();

      testInfo.annotations.push({
        type: 'boundary',
        description:
          'Success path (a real emailed code matching the rendered input count) needs live inbox access ' +
          'pass does not have — see docs/cross-service-b-evidence.md B3.',
      });
    },
  );

  test(
    'B4 - Social login (Google / Apple)',
    { tag: ['@boundary', '@nightly'] },
    async ({ page, loginPage }, testInfo) => {
      await openPath(page, '');
      const config = await readAppConfig(page);
      expect(config.login.social.enabled).toBe(true);
      expect(config.login.social.idps).toEqual(expect.arrayContaining(['google', 'apple']));

      for (const idp of ['Google', 'Apple'] as const) {
        await test.step(`${idp} login reaches the storefront proxy`, async () => {
          const [authorizeResponse] = await Promise.all([
            page.waitForResponse((response) =>
              new URL(response.url()).pathname.endsWith('/oauth2/authorize'),
            ),
            loginPage.clickSocialLogin(idp),
          ]);
          expect(authorizeResponse.status()).toBe(403);
        });
      }

      testInfo.annotations.push({
        type: 'boundary',
        description:
          'Both IdPs are blocked by the SLAS Private Client Proxy on this shared demo (403) — ' +
          'an infrastructure defect on the public demo, not a feature flag. See B4.',
      });
    },
  );

  test(
    'B5 - Reset a forgotten password (email callback)',
    { tag: ['@boundary', '@destructive', '@nightly'] },
    async ({ page, loginPage, registeredShopper }, testInfo) => {
      await openPath(page, '');
      const config = await readAppConfig(page);
      expect(config.login.resetPassword.mode).toBe('email');

      await loginPage.goToForgotPassword(uniqueEmail('reset-entry'));
      await expect(page.getByRole('heading', { name: 'Reset Password' })).toBeVisible();

      await page
        .getByRole('main')
        .getByRole('textbox', { name: 'Email', exact: true })
        .fill(registeredShopper.email);
      const [response] = await Promise.all([
        page.waitForResponse(
          (res) =>
            res.request().method() === 'POST' &&
            new URL(res.url()).pathname.endsWith('/oauth2/password/reset'),
        ),
        page.getByRole('button', { name: 'Reset Password', exact: true }).click(),
      ]);
      if (target.name === 'staging') {
        expect(response.status()).toBe(401);
        expect(await response.text()).toContain('no sender email defined');
        await expect(page.getByRole('alert')).toContainText('Something went wrong');
      } else {
        expect(response.status()).toBe(200);
        await expect(page.getByText(/you will receive an email/i)).toBeVisible();
      }

      testInfo.annotations.push({
        type: 'boundary',
        description:
          target.name === 'staging'
            ? 'Staging has no sender email configured (401); the UI masks this as a generic error.'
            : 'Completing the accepted reset needs the emailed link, outside this automated pass.',
      });
    },
  );

  signedInTest(
    'B9 - View order history and order detail',
    { tag: ['@destructive', '@nightly'] },
    async ({ page, productPage, checkoutPage, orderHistoryPage }) => {
      const order = await placeSignedInOrder(productPage, checkoutPage);
      await expect(checkoutPage.confirmation).toBeVisible();

      const ordersResponse = await orderHistoryPage.goto();
      expect(ordersResponse.status()).toBe(200);

      await expect(orderHistoryPage.orderNumber(order.orderNumber)).toBeVisible();
      await orderHistoryPage.viewDetails();
      await expect(page).toHaveURL(buildPath(`/account/orders/${order.orderNumber}`));
      await expect(page.getByText('Visa')).toBeVisible();
      await expect(orderHistoryPage.tracking).toContainText(/not shipped/i, { timeout: 15_000 });
    },
  );
});
