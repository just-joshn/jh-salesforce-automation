import { resolveTarget, storefrontUrl } from '../../support/targets';

const target = resolveTarget();

export const env = {
  E2E_TARGET: target.name,
  E2E_BASE_URL: target.baseURL,
  E2E_LOCALE: target.locale,
  E2E_CURRENCY: target.currency,
  SFCC_ORG_ID: target.orgId,
  SFCC_SITE_ID: target.siteId,
  SFCC_PRIVATE_CLIENT_ID: target.privateClientId,
  SFCC_PRIVATE_CLIENT_SECRET_PLACEHOLDER: '_PLACEHOLDER_PROXY-PWA_KIT_SLAS_CLIENT_SECRET',
} as const;

export const storefrontRequestUrl = (path = ''): string => storefrontUrl(target, path);

const organizationPath = (resourcePath: string): string =>
  `organizations/${env.SFCC_ORG_ID}/${resourcePath.replace(/^\/+/, '')}`;

export const proxyApiUrl = (apiFamily: string, resourcePath: string): string =>
  `${env.E2E_BASE_URL}/mobify/proxy/api/${apiFamily}/${organizationPath(resourcePath)}`;

export const slasPrivateUrl = (resourcePath: string): string =>
  `${env.E2E_BASE_URL}/mobify/slas/private/shopper/auth/v1/${organizationPath(resourcePath)}`;

export const withSite = (params: Record<string, string> = {}): Record<string, string> => ({
  ...params,
  siteId: env.SFCC_SITE_ID,
});

export const withLocale = (params: Record<string, string> = {}): Record<string, string> => ({
  ...params,
  siteId: env.SFCC_SITE_ID,
  locale: env.E2E_LOCALE,
});

export const basicAuth = (user: string, pass: string): Record<string, string> => ({
  Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`,
});

export const callbackUri = (path = '/callback'): string =>
  new URL(path, env.E2E_BASE_URL).toString();
