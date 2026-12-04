# Changelog

## 1.0.1

- Give authenticated browser and API tests their own shopper accounts. Reuse
  Playwright's test-scoped pages and request contexts. Remove open baskets in
  API fixture teardown.
- Use shopper-visible assertions for search, language switching, pickup, and
  keyboard navigation. Keep all existing scenario titles and project names.
- Dismiss tracking consent prompts in English and German.
- Restrict the public storefront canary to GET and HEAD. Selecting the public
  host limits Playwright to the canary project, even with a staging URL override.
- Run visual comparisons and snapshot updates in the pinned Linux AMD64
  Playwright image. Keep one Linux baseline per visual test.
- Run each nightly performance case three times in isolation. Run target and
  title-parity regression checks on pull requests.
