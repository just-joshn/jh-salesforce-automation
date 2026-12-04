import type { Locator, Page, Response } from '@playwright/test';
import { openPath } from '../site';

export class OrderHistoryPage {
  readonly tracking: Locator;
  readonly cancelOrder: Locator;
  readonly returnOrder: Locator;

  constructor(private readonly page: Page) {
    this.tracking = page.getByTestId('order-tracking-card');
    this.cancelOrder = page.getByRole('button', { name: /^cancel/i });
    this.returnOrder = page.getByRole('button', { name: /^return/i });
  }

  async goto(): Promise<Response> {
    const [ordersResponse] = await Promise.all([
      this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return (
          url.pathname.endsWith('/orders') &&
          url.searchParams.get('expand') === 'oms' &&
          response.request().method() === 'GET'
        );
      }),
      openPath(this.page, '/account/orders'),
    ]);
    return ordersResponse;
  }

  async gotoDetail(orderNumber: string): Promise<Response> {
    const [detailResponse] = await Promise.all([
      this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return (
          url.pathname.endsWith(`/orders/${orderNumber}`) &&
          url.searchParams.get('expand') === 'oms' &&
          response.request().method() === 'GET'
        );
      }),
      openPath(this.page, `/account/orders/${orderNumber}`),
    ]);
    return detailResponse;
  }

  orderNumber(orderNumber: string): Locator {
    return this.page.getByText(`Order Number: ${orderNumber}`, { exact: true });
  }

  async viewDetails(): Promise<void> {
    await this.page.getByRole('link', { name: 'View Details' }).click();
  }
}
