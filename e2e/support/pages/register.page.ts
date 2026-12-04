import type { Locator, Page } from '@playwright/test';
import type { RegistrationDetails } from '../../../api/support/customers.client';
import { openPath } from '../site';

export class RegisterPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly createAccount: Locator;
  readonly alert: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.getByRole('textbox', { name: 'First Name' });
    this.lastName = page.getByRole('textbox', { name: 'Last Name' });
    this.email = page.getByRole('textbox', { name: 'Email', exact: true });
    this.password = page.getByLabel('Password', { exact: true });
    this.createAccount = page.getByRole('button', { name: 'Create Account' });
    this.alert = page.getByRole('alert');
  }

  async goto(): Promise<void> {
    await openPath(this.page, '/registration');
  }

  async submit(details: RegistrationDetails): Promise<void> {
    await this.firstName.fill(details.firstName);
    await this.lastName.fill(details.lastName);
    await this.email.fill(details.email);
    await this.password.fill(details.password);
    await this.createAccount.click();
  }

  async register(details: RegistrationDetails): Promise<void> {
    await this.goto();
    await this.submit(details);
  }
}
