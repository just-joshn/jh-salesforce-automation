import type { Page } from '@playwright/test';
import { appConfigSchema, mobifyDataSchema } from '../../api/support/schemas/storefront-config';
import type { StorefrontAppConfig } from '../../support/storefront-config';

export async function readAppConfig(page: Page): Promise<StorefrontAppConfig> {
  const config = await page.locator('script#mobify-data').textContent();
  if (!config) throw new Error('The storefront document has no mobify-data config');
  const parsed = mobifyDataSchema.parse(JSON.parse(config));
  return appConfigSchema.parse(parsed.__CONFIG__.app);
}
