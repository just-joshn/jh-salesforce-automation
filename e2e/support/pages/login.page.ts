import type { Locator, Page } from '@playwright/test';
import { openPath } from '../site';

export class LoginPage {
  readonly email: Locator;
  readonly passwordTab: Locator;
  readonly password: Locator;
  readonly signIn: Locator;
  readonly continueButton: Locator;
  readonly forgotPassword: Locator;
  readonly alert: Locator;
  readonly codeInputs: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByRole('textbox', { name: 'Email', exact: true });
    this.passwordTab = page.getByRole('button', { name: 'Password', exact: true });
    this.password = page.getByLabel('Password', { exact: true });
    this.signIn = page.getByRole('button', { name: 'Sign In', exact: true });
    this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    this.forgotPassword = page.getByRole('button', { name: 'Forgot password?' });
    this.alert = page.getByRole('alert');
    this.codeInputs = page.getByRole('dialog').getByRole('textbox');
  }

  async goto(): Promise<void> {
    await openPath(this.page, '/login');
  }

  private async openWithEmail(email: string): Promise<void> {
    await this.goto();
    await this.email.fill(email);
  }

  async loginWithPassword(email: string, password: string): Promise<void> {
    await this.openWithEmail(email);
    await this.passwordTab.click();
    await this.password.fill(password);
    await this.signIn.click();
  }

  async requestPasswordlessCode(email: string): Promise<void> {
    await this.openWithEmail(email);
    await this.continueButton.click();
  }

  async enterOneTimeCode(code: string): Promise<void> {
    for (const [index, digit] of Array.from(code).entries()) {
      await this.codeInputs.nth(index).fill(digit);
    }
  }

  async clickSocialLogin(idp: 'Google' | 'Apple'): Promise<void> {
    await this.goto();
    await this.page.getByRole('button', { name: idp }).click();
  }

  async goToForgotPassword(emailAttempt: string): Promise<void> {
    await this.openWithEmail(emailAttempt);
    await this.passwordTab.click();
    await this.forgotPassword.click();
  }
}
