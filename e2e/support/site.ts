import { expect, type Locator, type Page } from '@playwright/test';
import { resolveTarget, storefrontPath } from '../../support/targets';

const target = resolveTarget();

export function buildPath(path = ''): string {
  return storefrontPath(target, path);
}

export function headerSearchBox(page: Page): Locator {
  return page.getByRole('searchbox', { name: 'Search for products...' });
}

export function accountMenuButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Open account menu' });
}

export async function handleConsent(page: Page): Promise<void> {
  const decline = page.getByRole('button', { name: /^(Decline tracking|Tracking ablehnen)$/ });
  await page.addLocatorHandler(decline, (button) => button.click());
}

export async function openPath(page: Page, path = ''): Promise<void> {
  await page.goto(buildPath(path));
}

export async function openMain(page: Page, path = ''): Promise<void> {
  await handleConsent(page);
  await openPath(page, path);
  await expect(page.getByRole('main')).toBeVisible();
}
