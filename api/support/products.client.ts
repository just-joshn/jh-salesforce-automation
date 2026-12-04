import { expect } from '@playwright/test';
import { withLocale } from './env';
import { ScapiClient } from './scapi-client';
import { parseJson } from './response';
import { categorySchema } from './schemas/search-products-stores';

const PRODUCTS_FAMILY = 'product/shopper-products/v1';

export class ProductsClient extends ScapiClient {
  async getCategory(accessToken: string, categoryId: string) {
    const response = await this.request.get(
      this.apiUrl(PRODUCTS_FAMILY, `categories/${categoryId}`),
      { headers: this.authed(accessToken), params: withLocale() },
    );
    expect(response.status(), 'get category').toBe(200);
    return parseJson<{ id: string; name: string }>(response, categorySchema, 'get category');
  }
}
