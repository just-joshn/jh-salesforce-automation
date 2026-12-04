# Salesforce Storefront Test Automation

Playwright tests in TypeScript for Salesforce PWA Kit storefronts.

The default target is the official seeded E2E deployment:

<https://scaffold-pwa-extra-features-e2e.mobify-storefront.com/>

The `canary` project uses the public demo for read-only checks:

<https://pwa-kit.mobify-storefront.com>

## Targets

Target profiles keep endpoint and URL-shape decisions out of individual tests:

| Profile   | Base URL                                                         | URL style       | Locale  | Currency |
| --------- | ---------------------------------------------------------------- | --------------- | ------- | -------- |
| `staging` | <https://scaffold-pwa-extra-features-e2e.mobify-storefront.com/> | root            | `en-GB` | `GBP`    |
| `canary`  | <https://pwa-kit.mobify-storefront.com>                          | `/global/en-US` | `en-US` | `USD`    |

`staging` is selected by default for the journey and quality projects. The `canary` project
always uses the public demo by default. `E2E_TARGET=canary` runs only that project. A staging
URL override pointing at the public demo also limits the run to `canary`. The profile's private
SLAS secret remains server-side in the storefront proxy. You do not need a saved shopper account
or a repository secret.

### Environment variables

| Variable                       | Purpose                                                 |
| ------------------------------ | ------------------------------------------------------- |
| `E2E_TARGET`                   | `staging` (default) or `canary`                         |
| `E2E_BASE_URL`                 | Optional safe base-URL override                         |
| `E2E_PATH_STYLE`               | Optional `root` or `site-locale` override               |
| `E2E_LOCALE`                   | Profile locale (`en-GB` staging, `en-US` canary)        |
| `E2E_CURRENCY`                 | Profile currency (`GBP` staging, `USD` canary)          |
| `SFCC_ORG_ID` / `SFCC_SITE_ID` | Optional compatible Commerce target overrides           |
| `SFCC_PRIVATE_CLIENT_ID`       | Safe client identifier for the storefront private proxy |

Additional compatible-profile overrides are documented in `.env.example`.
Never put a private SLAS secret, access token, or password in a tracked file.

## Test layers

The journey suite has 15 browser tests and 28 browserless API tests:

- **`e2e`**: Desktop Chromium journeys using the real storefront UI and proxy.
- **`api`**: Playwright `APIRequestContext` journeys using the real storefront proxy.

The API declarations are a directional superset of the browser declarations: every browser
journey has API coverage, while API may add contract/state assertions without a browser twin.
The parity check enforces browser declarations ⊆ API declarations (not equal counts or titles).
Run this check after changing either layer:

```bash
bun run check:title-parity
```

Together, the paired projects cover seven browser journey areas and eight API journey areas:

| Area                       | File                                  |  Tests |
| -------------------------- | ------------------------------------- | -----: |
| A. Discovery & Browse      | `a-discovery-and-browse.spec.ts`      |      1 |
| B. Account Lifecycle       | `b-account-lifecycle.spec.ts`         |      6 |
| C. Wishlist                | `c-wishlist.spec.ts`                  |      1 |
| D. Cart                    | `d-cart.spec.ts`                      |      1 |
| E. Checkout                | `e-checkout.spec.ts`                  |      4 |
| G. Localization            | `g-localization.spec.ts`              |      1 |
| H. Hybrid Continuity & OMS | `h-hybrid-continuity-and-oms.spec.ts` |      1 |
| **Browser declarations**   |                                       | **15** |

Some journeys check a live boundary instead of pretending an unavailable feature works. Examples
include disabled configuration, invalid passwordless codes, blocked social login, the PayPal
radio defect, missing SFRA routes, and an inactive OMS connection.

## Test tiers and commands

```bash
bun run check:target
bun run test:smoke
bun run test:e2e
bun run test:api
bun run test:cross-browser
bun run test:quality
bun run test:canary
```

`@smoke` marks the read-only tests for fast validation. `@destructive` marks account, basket,
wishlist, payment, and order mutations and requests for account emails. `@nightly` marks full or
expensive coverage. `@live` is reserved for the public canary. `@boundary` describes an expected
service or configuration boundary and is not a scheduling tier.

The dedicated quality commands are:

```bash
bun run test:a11y
bun run test:visual
bun run test:visual:update
bun run test:performance
bun run test:security
```

Accessibility checks are strict WCAG 2A/2AA axe checks and attach rule, impact, and node evidence.
Visual snapshots cover staging on Desktop Chromium and the phone, tablet, and desktop cart
breakpoints. `bun run test:visual` and `bun run test:visual:update` require Docker and use the
same pinned Linux AMD64 Playwright image as CI. Visual tests skip outside Linux if you run
Playwright directly. Review screenshot diffs before updating the snapshots. CI never updates
them automatically. The nightly job runs each performance case three
times, one at a time. Each sample checks the approved staging budgets and attaches navigation, LCP,
CLS, and transfer metrics. Security checks cover deployed headers, credential
leakage, and harmless reflected-input behavior without probing unrelated hosts.

Accessibility checks exclude the storefront defects listed in `e2e/quality/a11y.ts`. Any new
violation fails the test and appears in its report. An intermittent color-contrast finding on
**Add to Wishlist** remains visible.

## Browser projects

| Project         | Coverage                                           |
| --------------- | -------------------------------------------------- |
| `e2e`           | 15 qualifying Desktop Chromium journeys            |
| `api`           | Full 28-journey `APIRequestContext` suite          |
| `e2e-firefox`   | Read-only `@smoke` Desktop Firefox checks          |
| `e2e-webkit`    | Read-only `@smoke` Desktop WebKit checks           |
| `mobile-chrome` | Read-only `@smoke` Pixel-class Chromium checks     |
| `mobile-safari` | Read-only `@smoke` iPhone-class WebKit checks      |
| `a11y`          | WCAG accessibility quality checks                  |
| `visual`        | Linux Chromium visual regression checks            |
| `performance`   | Browser performance budget checks                  |
| `security`      | Read-only deployed security-boundary checks        |
| `canary`        | JavaScript-disabled public `@live` GET-only checks |
| Quality total   | 18 declarations across dedicated quality projects  |

Alternate browsers and devices run the approved read-only smoke matrix. The full account, basket,
checkout, and order mutation matrix remains limited to the focused staging Desktop Chromium/API
projects. Quality projects, including `canary`, run as dedicated projects.

## Project layout

```text
README.md
playwright.config.ts

api/
  specs/       # Vendored Salesforce SCAPI OpenAPI YAML files
  generated/   # TypeScript generated from api/specs/
  support/     # API clients, fixtures, workflows, test data, and Zod schemas
  tests/       # Browserless journey specs

e2e/
  quality/     # Accessibility, visual, performance, security, and canary specs
  support/     # Pages, components, fixtures, workflows, and test data
  tests/       # Browser journey specs

scripts/
  check-target.mjs
  check-title-parity.mjs
  fetch-api-specs.mjs
  generate-api-types.mjs

.github/workflows/
  playwright-pr.yml
  playwright-nightly.yml
  storefront-canary.yml
  codeql.yml
```

### Browser tests

The E2E layer uses page objects, fixtures, stateless UI helpers, and small workflow functions.
Tests say what the shopper does and assert the result. Selectors and page details stay in
`e2e/support/`; browser-only component-responsibility coverage is deferred.

Each browser test uses Playwright's own page and context. The `registeredShopper` fixture creates
a synthetic shopper through the API when a test needs an existing account. `signedInTest` signs
in with that shopper on the test's page. The password login and cart merge tests start with a
guest page so they can exercise sign-in themselves.

### API tests

The API layer uses Playwright request fixtures and small domain clients:

- `auth.client.ts` handles SLAS guest tokens and login flows.
- `customers.client.ts` handles accounts, addresses, wishlists, and order history.
- `baskets.client.ts` handles baskets and checkout steps.
- `orders.client.ts` handles order placement and OMS checks.
- `search.client.ts` handles suggestions and product search.
- `stores.client.ts` handles store and catalogue lookups.
- `workflows.ts` composes clients into checkout and account flows.

Normal Shopper API calls use the storefront proxy under `/mobify/proxy/api/...`. SLAS calls that
need the storefront's private client use `/mobify/slas/private/...`, matching the requests made by
the storefront. No private SLAS secret is stored in this repository.

Generated OpenAPI types give compile-time checks. Zod schemas validate response contracts at
runtime. Run the schema checks separately from the Playwright journey tests:

```bash
bun run test:contracts
```

## Requirements and setup

- Bun 1.4.0, installed by mise from `mise.toml`.
- Internet access to the selected storefront for live tests.

Install dependencies and the browser used by the focused E2E project:

```bash
mise install
bun install --frozen-lockfile
bunx playwright install chromium
```

Install Firefox and WebKit when running the cross-browser or full nightly matrix:

```bash
bunx playwright install firefox webkit
```

Copy the example environment file only when you need to change the defaults:

```bash
cp .env.example .env
```

`.env` is ignored by Git. Never put private credentials in a tracked file.

## CI tiers and reporting

Pull requests and pushes to `main` run static checks, staging API smoke, and staging Desktop
Chromium smoke. Nightly runs the full paired suites in two shards, alternate browser/device
smoke, and all dedicated quality projects. The public canary runs separately on its own schedule
and uses only `E2E_TARGET=canary`.

CI produces HTML, JUnit, GitHub annotations, and merged blob reports for nightly shards. CI keeps
HTML and JUnit reports for 14 days, blobs for one day, and failure artifacts for seven days.
Traces can include temporary shopper credentials and request headers. Keep them within the project.

## API specification files

The API specs are stored in `api/specs/`. They are not downloaded during a test run.

Fetch the newest published major-version-1 specs from Salesforce's public Commerce SDK repository,
then regenerate the TypeScript types:

```bash
bun run gen:api:fetch
bun run gen:api
```

`bun run gen:api:fetch` needs network access. `bun run gen:api` reads the vendored files locally. Do not
edit files in `api/generated/` by hand.

## Test data and live-site limits

The paired journeys use stable seeded products, stores, addresses, and a test card. Account,
basket, wishlist, checkout, and order journeys use unique test-scoped data. API fixtures remove
open baskets for the synthetic accounts they create. The shopper API cannot remove registered
customers or placed orders. Quality projects are read-only. The canary disables JavaScript and
blocks methods other than GET and HEAD. Its preflight checks the public document without
requesting a guest token.

Results can change when the selected catalogue, configuration, services, or network changes. The
suite intentionally records some live limitations:

- Passwordless success needs access to the real email code.
- Social-login success needs a real external identity provider.
- Some payment and OMS features are disabled or unavailable on the staging deployment.
- A live-site failure may be an environment problem, not a code problem.

The evidence index in `docs/cross-service-critical-user-journeys.md` links to focused, dated
journey-family evidence and separate cross-cutting/defect records.
The executable tests and current source code are the source of truth for what runs now.

## Development checks

Before opening a change, run the focused static and contract checks plus the relevant test tier:

```bash
bun run check:title-parity
bun run test:contracts
bun run typecheck
bun run lint
bun run format:check
bun run test:smoke
```

Keep API and E2E test titles aligned. Keep generated API files in sync with `api/specs/`, keep
quality-only specs out of title parity, and keep secrets out of Git.
