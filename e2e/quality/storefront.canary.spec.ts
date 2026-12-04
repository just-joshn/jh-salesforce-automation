import { expect, test, type Locator, type Page } from '@playwright/test';
import { resolveCanaryTarget, resolveTarget, storefrontPath } from '../../support/targets';
import { PRODUCTS } from '../support/test-data';

const target = resolveCanaryTarget(resolveTarget());

async function expectReadOnlyNavigation(
  page: Page,
  path: string,
  expectedTitle: RegExp | string,
  expectedContent: Locator,
): Promise<void> {
  const nonReadOnlyMethods: string[] = [];
  await page.route('**/*', async (route) => {
    const method = route.request().method();
    if (method === 'GET' || method === 'HEAD') return route.continue();
    nonReadOnlyMethods.push(method);
    await route.abort();
  });

  const response = await page.goto(storefrontPath(target, path));
  expect(response?.status(), `status for ${path || 'home'}`).toBe(200);
  await expect(page).toHaveTitle(expectedTitle);
  await expect(expectedContent).toBeVisible();
  expect(nonReadOnlyMethods, 'canary navigation methods').toEqual([]);
}

test.describe('Public storefront canary', { tag: '@live' }, () => {
  test('serves the public home page', async ({ page }) => {
    const product = page
      .getByRole('main')
      .getByRole('link', { name: new RegExp(PRODUCTS.silkTie.name) });
    await expectReadOnlyNavigation(page, '', /Home Page/, product);
  });

  test('serves public product search', async ({ page }) => {
    const results = page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'tie', exact: true });
    await expectReadOnlyNavigation(page, '/search?q=tie', 'tie', results);
  });
});
