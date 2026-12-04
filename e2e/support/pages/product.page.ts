import type { Locator, Page } from '@playwright/test';
import { openPath } from '../site';

export interface ProductRef {
  id: string;
  color: string;
}

export class ProductPage {
  readonly addedToCart: Locator;
  readonly pickup: Locator;
  readonly storePicker: Locator;

  constructor(private readonly page: Page) {
    this.addedToCart = page.getByRole('dialog', { name: 'Added to Cart' });
    this.pickup = page.getByRole('radio', { name: /^(free pickup in|pick up in store)$/i });
    this.storePicker = page.getByRole('dialog').filter({
      has: page.getByRole('heading', { name: 'Find a Store', exact: true }),
    });
  }

  async goto(product: ProductRef): Promise<void> {
    await openPath(this.page, `/product/${product.id}`);
  }

  color(name: string): Locator {
    return this.page
      .getByRole('radiogroup', { name: /^colou?r$/i })
      .getByRole('radio', { name, exact: true });
  }

  async selectColor(name: string): Promise<void> {
    await this.color(name).click();
  }

  async choosePickUpInStore(): Promise<void> {
    await this.page.getByText(/^(free pickup in|pick up in store)$/i).click();
  }

  async selectPickupStore(storeId: string): Promise<void> {
    const storeRadio = this.page.locator(`[aria-describedby="store-info-${storeId}"]`);
    await this.storePicker.locator('label').filter({ has: storeRadio }).click();
  }

  async addToCart(): Promise<void> {
    await this.page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.addedToCart.getByRole('link', { name: 'Proceed to Checkout' }).click({
      timeout: 25_000,
    });
  }

  async addToWishlist(): Promise<void> {
    await this.page.getByRole('button', { name: 'Add to Wishlist' }).click();
  }
}
