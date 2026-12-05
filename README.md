# bysightalone QA portfolio

Selected automated tests and case studies covering accessibility, missing-content regression and performance investigation for [bysightalone.blog](https://bysightalone.blog/), an art and writing website built with WordPress.

## Coverage

| Area | Checks |
| --- | --- |
| Public REST API | Discovery, published posts and detail retrieval, pagination, public page slugs, structured errors |
| Accessibility | Axe scans of Home, Writing, Artwork and About using supported WCAG A/AA rules; review-search keyboard flow |
| Artwork regression | Captions match accessible names; deck labels stay correct when changing selection; Tonberry search, image loading, filters and navigation |
| Performance | Simulated 4G/5G artwork readiness; page-load budgets, TTFB and slow-resource evidence |

Desktop checks use Chrome at 1440 × 900. Mobile checks use a 393 × 851 touch-enabled Chrome viewport with Chrome's native desktop user agent. Real-device and screen-reader testing complement these automated checks. API checks run once under the desktop project.

## Run locally

Install Node.js and Google Chrome, then run:

```sh
npm ci
npm run test:api
npm run test:a11y
npm run test:artwork
npm run test:tonberry
npm run test:performance
```

Use `npm run test:desktop` or `npm run test:mobile` for each project, and `npm test` for all selected tests. View results with `npm run test:report`.

The suite defaults to the public live site. Set `BASE_URL` to a compatible staging installation to change the target. The checks perform read-only API requests and browser interactions. Requests use two workers by default.

On Windows systems with a managed certificate chain, Node may need the system trust store. In PowerShell, set `$env:NODE_USE_SYSTEM_CA='1'` before running API checks if certificate-chain errors occur.

## Case studies

- [Artwork accessibility](case-studies/artwork-accessibility.md): finding a visible-label mismatch, preserving accessible names through selection changes and verifying the deployed fix.
- [Tonberry regression](case-studies/tonberry-regression.md): distinguishing missing inventory from broken search, restoring shared map/deck data and testing touch interaction and navigation.
- [Artwork performance](case-studies/artwork-performance.md): investigating trace evidence, verifying a 35.7% image-size reduction and comparing repeat measurements without overstating causation.

## Recorded results

On 5 December 2026, the Mac production performance retest recorded 6/6 passing executions: two desktop tests repeated three times with one worker. These historical results were reviewed from the updated source repository on main. See the performance case study for raw values, cache conditions and limitations.

**Latest portfolio validation: 16/16 passed** across desktop and mobile on 5 December 2026. [The validation record](results/2026-12-05.md) includes the Windows live results and machine-readable evidence. API and full-page accessibility scans were outside that focused run.

Earlier evidence: all five API checks and both keyboard review-search checks passed on 4 December. Full-page accessibility scans reported undersized colour-theme targets; that finding remains recorded as open. Artwork accessible-name mismatches were fixed and subsequent focused regressions passed. Tonberry was restored and verified after deployment. These dated observations do not assert that the entire site is currently defect-free.

Automated axe checks cover supported rules and attach incomplete results requiring manual review. Chrome mobile emulation does not establish physical-device or Safari coverage. Screenshots, traces and generated reports stay local; this public repository contains selected test code, case studies and concise result summaries.
