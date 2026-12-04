import { expect, type Locator, type Page } from '@playwright/test';
import { fillAddressForm } from '../ui/address-form';
import type { AddressInput, CreditCardInput } from '../test-data';

export interface PlacedOrder {
  status: number;
  orderNumber: string;
}

export class CheckoutPage {
  readonly heading: Locator;
  readonly guestCheckout: Locator;
  readonly contactInfo: Locator;
  readonly signOut: Locator;
  readonly placementError: Locator;
  readonly placeOrderButton: Locator;
  readonly confirmation: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Checkout', level: 1 });
    this.guestCheckout = page.getByRole('button', { name: 'Checkout as Guest' });
    this.contactInfo = page.getByRole('heading', { name: 'Contact Info' });
    this.signOut = page.getByRole('button', { name: 'Sign Out' });
    this.placementError = page.getByText(/unexpected error occurred during checkout/i);
    this.placeOrderButton = page.getByTestId('sf-checkout-place-order-btn');
    this.confirmation = page.getByRole('heading', { name: 'Thank you for your order!' });
  }

  async continueAsGuest(email: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
    await this.guestCheckout.click();
  }

  async editContactInfo(): Promise<void> {
    await this.page.getByRole('button', { name: 'Edit Contact Info' }).click();
  }

  async fillShippingAddress(address: AddressInput): Promise<void> {
    const addNewAddress = this.page.getByRole('button', { name: /add new address/i });
    const editShippingAddress = this.page.getByRole('button', { name: 'Edit Shipping Address' });
    const firstNameField = this.page.getByRole('textbox', { name: 'First Name' });
    await editShippingAddress
      .or(addNewAddress)
      .or(firstNameField)
      .filter({ visible: true })
      .first()
      .waitFor({ timeout: 15_000 });
    if (await editShippingAddress.isVisible()) {
      await editShippingAddress.click();
    }
    if (await addNewAddress.isVisible()) {
      await addNewAddress.click();
    }
    await fillAddressForm(this.page, address);
    await this.page.getByRole('button', { name: 'Continue to Shipping Method' }).click();
  }

  async shipToMultipleAddresses(): Promise<void> {
    await this.page.getByRole('button', { name: 'Ship to multiple addresses' }).click();
  }

  async addMultiShipDeliveryAddress(productName: string, address: AddressInput): Promise<void> {
    await this.page
      .getByRole('button', { name: `Add new delivery address for ${productName}` })
      .click();
    await fillAddressForm(this.page, address);
    await this.page.getByRole('button', { name: 'Save' }).click();
  }

  async continueWithSelectedDeliveryAddresses(): Promise<void> {
    await this.page
      .getByRole('button', { name: 'Continue to next step with selected delivery addresses' })
      .click();
  }

  async continueToPaymentIfPrompted(): Promise<void> {
    const continueToPayment = this.page.getByRole('button', { name: 'Continue to Payment' });
    const cardNumberField = this.page.getByRole('textbox', { name: 'Card Number' });
    await continueToPayment
      .or(cardNumberField)
      .filter({ visible: true })
      .first()
      .waitFor({ timeout: 15_000 });
    if (await continueToPayment.isVisible()) {
      await continueToPayment.click();
    }
  }

  async fillPayment(card: CreditCardInput, billingAddress?: AddressInput): Promise<void> {
    const cardNumberField = this.page.getByRole('textbox', { name: 'Card Number' });
    await cardNumberField.fill(card.number, { timeout: 25_000 });
    await this.page.getByRole('textbox', { name: 'Name on Card' }).fill(card.name);
    await this.page.getByRole('textbox', { name: 'Expiration Date' }).fill(card.expiration);
    await this.page.getByRole('textbox', { name: 'Security Code' }).fill(card.cvv);

    if (
      billingAddress &&
      (await this.page.getByRole('textbox', { name: 'First Name', exact: true }).isVisible())
    ) {
      await fillAddressForm(this.page, billingAddress);
    }
    await this.page.getByRole('button', { name: 'Review Order' }).click();
  }

  async placeOrder(): Promise<PlacedOrder> {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname.endsWith('/orders') &&
          response.request().method() === 'POST',
      ),
      this.placeOrderButton.click(),
    ]);
    await expect(this.page).toHaveURL(/\/checkout\/confirmation\/[^/?#]+(?:[?#]|$)/, {
      timeout: 20_000,
    });
    const pathname = new URL(this.page.url()).pathname;
    const orderNumber = pathname.slice(pathname.lastIndexOf('/') + 1);
    return { status: response.status(), orderNumber };
  }

  async completeFromShippingStep(
    address: AddressInput,
    card: CreditCardInput,
  ): Promise<PlacedOrder> {
    await this.fillShippingAddress(address);
    await this.continueToPaymentIfPrompted();
    await this.fillPayment(card);
    return this.placeOrder();
  }

  orderNumber(orderNumber: string): Locator {
    return this.page.getByText(`Order Number: ${orderNumber}`, { exact: true });
  }
}
