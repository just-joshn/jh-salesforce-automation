import { expect, test } from '../support/fixtures';
import { readAppConfig } from '../support/app-config';
import { resolveTarget, storefrontPath } from '../../support/targets';
import { openPath } from '../support/site';

const target = resolveTarget();

test.describe('G. Localization', { tag: '@localization' }, () => {
  test('G1 - Switch storefront language', { tag: '@smoke' }, async ({ page }) => {
    await openPath(page, '');
    const config = await readAppConfig(page);
    const site = config.sites.find((candidate) => candidate.id === target.siteId);
    if (!site) throw new Error(`Storefront config contains no site ${target.siteId}`);
    const localeSelector = page.getByRole('combobox', {
      name: /Select Language|Sprache auswählen/,
    });
    await expect(localeSelector.getByRole('option')).toHaveCount(site.l10n.supportedLocales.length);
    await test.step('Switching to German changes the URL locale and translates the selector itself', async () => {
      await localeSelector.selectOption('de-DE');
      const expectedPath = storefrontPath({ ...target, pathStyle: 'site-locale', locale: 'de-DE' });
      await expect(page).toHaveURL(
        (url) => url.pathname === expectedPath || url.pathname === `${expectedPath}/`,
      );
      await expect(page.getByRole('combobox', { name: 'Sprache auswählen' })).toHaveValue('de-DE');
    });
  });
});
