import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { env } from './env';
import { readAppConfig } from './app-config';
import { SlasClient } from './auth.client';
import { BasketsClient } from './baskets.client';
import { CheckoutClient } from './checkout.client';
import { CustomerBasketsClient } from './customer-baskets.client';
import { CustomersClient } from './customers.client';
import { OrdersClient } from './orders.client';
import { ProductsClient } from './products.client';
import { SearchClient } from './search.client';
import { StoresClient } from './stores.client';
import { uniqueEmail, VALID_PASSWORD } from './test-data';
import { parseJson } from './response';
import { customerRegistrationSchema } from './schemas';

export interface ShopperAccount {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  customerId: string;
  accessToken: string;
}

export interface GuestSession {
  accessToken: string;
  usid: string;
  customerId: string;
}

interface TestFixtures {
  guestSession: GuestSession;
  shopperAccount: ShopperAccount;
}

export const test = base.extend<TestFixtures>({
  guestSession: async ({ request }, use) => {
    const guest = await new SlasClient(request).guestToken();
    await use({
      accessToken: guest.access_token,
      usid: guest.usid,
      customerId: guest.customer_id,
    });
  },

  shopperAccount: async ({ request }, use, testInfo) => {
    const slas = new SlasClient(request);
    const guest = await slas.guestToken();
    const account = {
      firstName: 'Cuj',
      lastName: 'Api',
      email: uniqueEmail('account', testInfo.workerIndex),
      password: VALID_PASSWORD,
    };
    const registration = await new CustomersClient(request).register(guest.access_token, account);
    expect(registration.status(), 'shopper account registration').toBe(200);
    const created = await parseJson<{ customerId: string }>(
      registration,
      customerRegistrationSchema,
      'shopper account registration',
    );

    const login = await slas.loginWithPassword(account.email, account.password, guest.usid);
    expect(login.status, 'shopper account login').toBe(303);
    if (!login.token) {
      throw new Error('shopper account login produced no token');
    }
    const accessToken = login.token.access_token;

    try {
      await use({ ...account, customerId: created.customerId, accessToken });
    } finally {
      await new CustomerBasketsClient(request).deleteOpenBaskets(accessToken, created.customerId);
    }
  },
});

export { expect };

export const clients = {
  slas: (request: APIRequestContext) => new SlasClient(request),
  customers: (request: APIRequestContext) => new CustomersClient(request),
  baskets: (request: APIRequestContext) => new BasketsClient(request),
  checkout: (request: APIRequestContext) => new CheckoutClient(request),
  customerBaskets: (request: APIRequestContext) => new CustomerBasketsClient(request),
  orders: (request: APIRequestContext) => new OrdersClient(request),
  search: (request: APIRequestContext) => new SearchClient(request),
  stores: (request: APIRequestContext) => new StoresClient(request),
  products: (request: APIRequestContext) => new ProductsClient(request),
};

export async function probeSfraRoute(request: APIRequestContext, route: string): Promise<number> {
  const url = new URL(
    `/on/demandware.store/Sites-${env.SFCC_SITE_ID}-Site/en_US/${route}`,
    env.E2E_BASE_URL,
  ).toString();
  const response = await request.get(url);
  return response.status();
}

export { readAppConfig };
