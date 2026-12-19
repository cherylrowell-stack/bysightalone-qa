# Controlled failure simulation — run catalogue

## Scope
The existing product suite specs/network-resilience.spec.js already checks first-party resources and runtime errors (NET-02), repeated offline/online recovery (NET-03), interrupted document load (NET-04), and blocked images (NET-05), using Chromium. Keep those tests; do not duplicate their installed-site journeys. The following fixture tests extend the fault types and prove the route-injection technique on all five emulated browser configurations. They are not proof of actual product resilience.

| Run ID | New controlled case | Fixture assertion | Product candidate application (pending review) |
| --- | --- | --- | --- |
| QW-14a | API HTTP 500 | Visible error, no false data, explicit successful retry | First-party API driven feature; confirm intended fallback or recovery |
| QW-14b | HTTP 429 | Visible error, no repeated request before user retry; synthetic Retry-After: 0 | Feed/API with rate limiting; check the approved backoff policy and retry-after behaviour separately |
| QW-14c | 200 with malformed JSON | Error state, no bogus results, recover | Feed or API parser |
| QW-14d | 200 with invalid schema | Error state, no bogus results, recover | Missing or wrong-type fields |
| QW-14e | Aborted API request | Recover through manual retry, no pageerror | In-flight request failure, not full offline navigation |
| QW-14f | Delayed old response after new response | New results remain, stale response actually settles | Interactive async search/filter if candidate uses requests; do not apply to purely client-side filtering |
| QW-14g | Third-party feed unavailable | Plan only | Verify core navigation, fallback messaging and no broken layout when external integration fails; intercept one reviewed route, never call the external service intentionally |

For candidate transfer, inspect source and identify whether the feature is server-rendered, client-side or third-party. Approve the expected UX (may be cached content, fallback, or retry; do not mandate this fictional fixture UI), exact request pattern, candidate SHA and loopback URL. Intercept only the intended request. Record failure injection count, expected/observed UI, browser errors and recovery, with private reports. Never run failure injection against the live website or third-party services. No load generation. Preserve known failures and distinguish mocked responses from real network conditions.

## Run
```sh
npm run test:ci-fixture -- --grep 'synthetic (HTTP|malformed JSON|invalid response schema|aborted API request|delayed response)'
```
This focused run selects six cases, five browser projects, three repetitions, zero retries (90 planned executions). Full fixture CI selects 13 cases, five projects, three repetitions (195). The full-count verifier is not intended for filtered runs. Synthetic app exposes only loopback GETs; route mocks are deterministic and report JSON evidence. The 429 test does not assert nonzero backoff and the delay test uses a controlled gate rather than sleeping.

## Other practical runs
- Product network smoke: existing NET-02, run with verified target and recorded build.
- Connectivity recovery: existing NET-03/04, Chromium-specific CDP; add real-device manual network switching separately.
- UX fallback: NET-05 plus QW-14g when a reviewed candidate exists.
- Visual regression: use approved stable baselines on the candidate, not synthetic screenshots.
