import { randomUUID } from 'node:crypto';
import type { RegistrationDetails } from '../../api/support/customers.client';
import {
  ADDRESS_FACTS,
  EMAIL_DOMAINS,
  PAYMENT_FACTS,
  PRODUCT_FACTS,
  STORE_FACTS,
} from '../../support/test-data';

export const PRODUCTS = {
  hoopEarring: { ...PRODUCT_FACTS.hoopEarring, unitPrice: '$30.00' },
  silkTie: { ...PRODUCT_FACTS.silkTie },
} as const;

export const ACCEPTED_EMAIL_DOMAIN = EMAIL_DOMAINS.accepted;
export const REJECTED_EMAIL_DOMAIN = EMAIL_DOMAINS.rejected;

export const VALID_PASSWORD = process.env.E2E_TEST_PASSWORD ?? 'CujAutomation!2026';

export interface AddressInput {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

export const PRIMARY_ADDRESS: AddressInput = {
  ...ADDRESS_FACTS.primary,
  state: ADDRESS_FACTS.primary.stateName,
};

export const SECONDARY_ADDRESS: AddressInput = {
  ...ADDRESS_FACTS.secondary,
  state: ADDRESS_FACTS.secondary.stateName,
};

export const PICKUP_BILLING_ADDRESS: AddressInput = {
  ...ADDRESS_FACTS.pickupBilling,
  state: ADDRESS_FACTS.pickupBilling.stateName,
};

export interface CreditCardInput {
  number: string;
  name: string;
  expiration: string;
  cvv: string;
}

export const TEST_VISA: CreditCardInput = {
  number: PAYMENT_FACTS.visa.number,
  name: PAYMENT_FACTS.visa.name,
  expiration: `${PAYMENT_FACTS.visa.expirationMonth}/${String(PAYMENT_FACTS.visa.expirationYear).slice(-2)}`,
  cvv: PAYMENT_FACTS.visa.cvv,
};

export const STORE_LOCATOR_ZIP = STORE_FACTS.locatorPostalCode;

export const STORES = {
  nearest: { id: '00001', name: STORE_FACTS.nearest },
} as const;

export function uniqueEmail(prefix: string): string {
  return `cuj-${prefix}-${randomUUID()}@${ACCEPTED_EMAIL_DOMAIN}`;
}

export function rejectedEmail(prefix: string): string {
  return `cuj-${prefix}-${randomUUID()}@${REJECTED_EMAIL_DOMAIN}`;
}

export function shopperAccount(prefix: string): RegistrationDetails {
  return {
    firstName: 'Cuj',
    lastName: 'Automation',
    email: uniqueEmail(prefix),
    password: VALID_PASSWORD,
  };
}
