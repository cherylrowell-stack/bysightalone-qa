# Core smoke expansion — 5 December 2026

The expanded automatic CI selection passed locally against the public production site: **47 passed, 5 intentionally skipped**, approximately 4.4 minutes, one worker, CI mode. There were no failures or retries. The duplicate mobile API cases are skipped because the same contracts run on desktop.

## Desktop

26 passed: 16 core smoke checks, five API contracts, two artwork-label regressions and three Tonberry regressions. Viewport 1440 × 900 in Chrome.

## Mobile

21 passed and five API skips: the same 16 core checks and five artwork/Tonberry regressions. Chrome at 393 × 851 with touch and mobile layout emulation; physical devices and Safari were outside scope.

## Added coverage

- Three homepage path destinations, expected page headings and brand-link return navigation.
- The current journal card opens the matching same-site article and heading.
- Two missing paths return HTTP 404 and provide functioning home recovery.
- Writing review search and platform combinations, empty-state reset, load-more ordering/count, original-review metadata/destinations, and archive initialisation after homepage navigation.
- Artwork search, empty-state/reset, category toggles, selected preview title/image/full-size link and mouse/touch close.

The core selection now has 16 cases per viewport: four page smoke cases, six navigation/error cases, four Writing cases and two Artwork cases. It reuses and promotes existing site-suite coverage where applicable. Specific Tonberry and accessible-name regressions remain separate, avoiding repeated tests for every artwork. External archive destinations are validated as URLs and target attributes; third-party pages are not opened. No content or production code changed.

```sh
npm run test:smoke
npm run test:ci
```

All added cases use `@smoke`, which the existing push/PR workflow already selects. Performance remains in its manual workflow; full-page accessibility scans remain available separately. Local HTML/JUnit reports contain per-test evidence. GitHub Actions stores reports from its own run as artifacts.
