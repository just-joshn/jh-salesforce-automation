import { expect } from '@playwright/test';
import { withLocale, withSite } from './env';
import { ScapiClient } from './scapi-client';
import type { Basket } from './scapi-types';
import { parseJson } from './response';
import { customerBasketsResponseSchema } from './schemas/baskets';

export class CustomerBasketsClient extends ScapiClient {
  async listCustomerBaskets(accessToken: string, customerId: string): Promise<Basket[]> {
    const response = await this.request.get(
      this.apiUrl('customer/shopper-customers/v1', `customers/${customerId}/baskets`),
      { headers: this.authed(accessToken), params: withSite() },
    );
    expect(response.status(), 'list customer baskets').toBe(200);
    const body = await parseJson<{ baskets?: Basket[] }>(
      response,
      customerBasketsResponseSchema,
      'list customer baskets',
    );
    return body.baskets ?? [];
  }

  async deleteOpenBaskets(accessToken: string, customerId: string): Promise<void> {
    for (const basket of await this.listCustomerBaskets(accessToken, customerId)) {
      if (!basket.basketId || basket.status === 'completed') continue;
      const response = await this.request.delete(
        this.apiUrl('checkout/shopper-baskets/v2', `baskets/${basket.basketId}`),
        { headers: this.authed(accessToken), params: withLocale() },
      );
      expect([204, 404], 'delete basket').toContain(response.status());
    }
  }
}
