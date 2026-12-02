# TESTING STRATEGY — Phase 20 (2026-12-02)

## Baseline found
Zero test files/frameworks in backend & frontend; zero CI. Nothing was removed or weakened.

## Adopted now
1. **API integration suite** — `scripts/api_integration_test.mjs` (Node built-ins, no new deps): 31 assertions across health, catalog, admin auth/RBAC, forged-token rejection, customer journey (login→address→COD order→atomic stock→both dashboards→forged-payment rejection→cancel→stock restore), validation, oversell, coupons, honest 503s, forgot-password, rate limiting. Runs against the live backend; writes `docs/testing/last-run.json`.
2. **Browser QA** — agent-browser session for login + fixed admin pages (evidence in TEST_EXECUTION_REPORT).
3. **Static gates** — `npx tsc --noEmit` clean after every change; `next build` green.

## Recommended next levels (require npm registry work)
- Unit: discount/coupon math, stock guard helper, eazebuzz hash (jest + supertest harness in backend).
- E2E: Playwright spec pack for the four admin-to-customer workflows (staging only).
- Visual: 1440/768/390 screenshot diffs on home/products/PDP/admin dashboard.
- CI: GitHub Action — typecheck + lint + build + API suite (backend+frontend containers) on every PR.

## Rule
Never weaken or skip tests to pass; new endpoints must add suite assertions.
