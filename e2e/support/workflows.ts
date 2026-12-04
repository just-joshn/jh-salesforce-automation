import type { CheckoutPage, PlacedOrder } from './pages/checkout.page';
import type { ProductPage, ProductRef } from './pages/product.page';
import { PRIMARY_ADDRESS, PRODUCTS, TEST_VISA } from './test-data';

export async function addProductAndProceedToCheckout(
  productPage: ProductPage,
  product: ProductRef,
): Promise<void> {
  await productPage.goto(product);
  await productPage.selectColor(product.color);
  await productPage.addToCart();
  await productPage.proceedToCheckout();
}

export async function placeSignedInOrder(
  productPage: ProductPage,
  checkoutPage: CheckoutPage,
): Promise<PlacedOrder> {
  await addProductAndProceedToCheckout(productPage, PRODUCTS.hoopEarring);
  return checkoutPage.completeFromShippingStep(PRIMARY_ADDRESS, TEST_VISA);
}
