import { expect, signedInTest as test } from '../support/fixtures';
import { placeSignedInOrder } from '../support/workflows';

test.describe('H. Hybrid Continuity & Order Management (config-off complements)', {
  tag: ['@hybrid-continuity', '@config-off'],
}, () => {
  test('H2 - Shipment tracking, cancellation, and returns have nothing to act on (OMS not connected)', {
    tag: ['@destructive', '@nightly'],
  }, async ({ productPage, checkoutPage, orderHistoryPage }) => {
    const order = await placeSignedInOrder(productPage, checkoutPage);
    await expect(checkoutPage.confirmation).toBeVisible();

    const detailResponse = await orderHistoryPage.gotoDetail(order.orderNumber);
    expect(detailResponse.status()).toBe(200);

    await expect(orderHistoryPage.tracking).toContainText(/not shipped/i, { timeout: 15_000 });
    await expect(orderHistoryPage.cancelOrder).toBeHidden();
    await expect(orderHistoryPage.returnOrder).toBeHidden();
  });
});
