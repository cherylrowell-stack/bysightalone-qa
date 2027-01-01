# bysightalone QA portfolio

Selected automated tests and case studies covering accessibility, missing-content regression, interactive release verification and performance investigation for [bysightalone.blog](https://bysightalone.blog/), an art and writing website built with WordPress.

## Coverage

| Area | Checks |
| --- | --- |
| Core smoke | Home, Writing, Artwork and About responses/headings/viewport; homepage path destinations and return navigation; article links; real 404 responses and recovery |
| QA Vault | Four homepage pathways, responsive 4/2/1-column layout, keyboard/touch navigation and return, public Vault content and exact portfolio-link destinations |
| Writing flows | Review search/platform combinations, empty-state reset, load-more ordering/count, original-link metadata and navigation initialisation |
| Writing release | More Poetry/card/arrow alignment, CTA consistency, shared A/B/X/Y controls and tags, artwork-only highlight, review frame/spacing, backgrounds and palette changes |
| Artwork flows | Search/empty/reset, category toggles, real preview image and destination, mouse/touch close |
| Artwork browser draft | Separate checksum-verified draft suite: map/list state, thumbnails, filters, artwork anchors/details, keyboard, mobile geometry and accessibility; not installed-site evidence |
| Public REST API | Discovery, published posts and detail retrieval, pagination, public page slugs, structured errors |
| Accessibility | Axe scans of Home, Writing, Artwork and About using supported WCAG A/AA rules; review-search keyboard flow |
| Artwork regression | Captions match accessible names; deck labels stay correct when changing selection; Tonberry search, image loading, filters and navigation |
| Home side quest | Larger artwork/control sizing, image proportions, mouse/touch movement, reveal/reset, hover/focus/close, return navigation and image-load races |
| Latest article and mobile atlas release | Runtime public-post selection, hero spacing, article return links, CTA/Studio alignment, existing Lightning media, three map palettes and narrow-layout interaction |
| Performance | Simulated 4G/5G artwork readiness; page-load budgets, TTFB and slow-resource evidence |

Desktop checks use Chrome at 1440 × 900. Mobile checks use a 393 × 851 touch-enabled Chrome viewport with Chrome's native desktop user agent. Real-device and screen-reader testing complement these automated checks. API checks run once under the desktop project.

## Run locally

Install Node.js and Google Chrome, then run:

```sh
npm ci
npm run test:smoke
npm test -- --grep @qa-vault --workers=1 --retries=0
npm run test:api
npm run test:a11y
npm run test:artwork
npm run test:tonberry
npm run test:sidequest
npm run test:writingpolish
npm run test:moonlit
npm run test:performance
```

Use `npm run test:desktop` or `npm run test:mobile` for each project, and `npm test` for all selected tests. View results with `npm run test:report`.

The main suite requires an explicit `BASE_URL`; missing, blank, malformed and credential-bearing URLs are rejected. Set it to a verified, approved target before running the commands above. Never target production without explicit authorisation. Run `npm run test:environment` to check configuration validation without launching browsers. The checks perform read-only API requests and browser interactions. Requests use two workers by default.

On Windows systems with a managed certificate chain, Node may need the system trust store. In PowerShell, set `$env:NODE_USE_SYSTEM_CA='1'` before running API checks if certificate-chain errors occur.

## Case studies

- [Latest article, Studio and mobile atlas release](case-studies/moonlit-release.md): acceptance criteria, Cheryl's manual sign-off, candidate versus installed verification, browser coverage and release traceability.
- [Writing-page release verification](case-studies/writing-polish-release.md): testing responsive carousel/CTA geometry, shared controls and tags, review presentation, palette changes and the installed WordPress update.
- [Responsive side quest release](case-studies/side-quest-release.md): enlarging the actual puzzle, validating portrait/landscape fixtures, checking asynchronous image races and verifying the installed WordPress addon.
- [Artwork accessibility](case-studies/artwork-accessibility.md): finding a visible-label mismatch, preserving accessible names through selection changes and verifying the deployed fix.
- [Tonberry regression](case-studies/tonberry-regression.md): distinguishing missing inventory from broken search, restoring shared map/deck data and testing touch interaction and navigation.
- [Artwork performance](case-studies/artwork-performance.md): investigating trace evidence, verifying a 35.7% image-size reduction and comparing repeat measurements without overstating causation.

## Recorded results

**Latest component validation — 16 December 2026:** all 30 focused installed-site checks passed in CI for Moonlit 0.1.1, with no retries. The [dated hotfix record](results/2026-12-16-moonlit-hotfix.md) and [machine-readable evidence](results/2026-12-16-moonlit-hotfix.json) include the regression, correction, actual runtimes and package/asset traceability. [The case study](case-studies/moonlit-release.md) separates Cheryl's manual review from Codex-assisted automation and records remaining gaps.

The separate broader CI run passed 113 checks, with 21 intentional skips. Its selection and limits are recorded alongside the focused result; the counts are not combined as unique coverage.

**Previous component validation — 15 December 2026:** 27/27 focused installed-site Moonlit checks passed. [The original record](results/2026-12-15-moonlit.md) remains historical evidence. The broader workflow subsequently found a hidden-action regression and a gallery-order fixture assumption; those are documented in the 16 December follow-up. The earlier focused pass is not presented as full-site acceptance.

**Previous component validation — 14 December 2026:** 6/6 Writing release checks passed in 90.4 seconds across desktop/mobile emulation. See [the dated record](results/2026-12-14-writing-polish.md) and [machine-readable evidence](results/2026-12-14-writing-polish.json). This is a fresh run of the public portfolio tests against the installed update. It is separate from the earlier six passing production-verification checks and from the broader GitHub Actions selection.

**Previous component validation — 8 December 2026:** 10/10 side quest checks passed across desktop/mobile emulation, followed by 2/2 focused checks after strengthening the delayed-image assertion. See [the dated record](results/2026-12-08-side-quest.md), including runtime, corrected portrait/landscape fixtures and the two-run validation sequence. These are focused component results; the broader historical selections remain recorded below.

On 5 December 2026, the Mac production performance retest recorded 6/6 passing executions: two desktop tests repeated three times with one worker. These historical results were reviewed from the updated source repository on main. See the performance case study for raw values, cache conditions and limitations.

**Previous portfolio validation: 16/16 passed** across desktop and mobile on 5 December 2026. [The validation record](results/2026-12-05.md) includes the Windows live results and machine-readable evidence. API and full-page accessibility scans were outside that focused run.

Earlier evidence: all five API checks and both keyboard review-search checks passed on 4 December. Full-page accessibility scans reported undersized colour-theme targets; that finding remains recorded as open. Artwork accessible-name mismatches were fixed and subsequent focused regressions passed. Tonberry was restored and verified after deployment. These dated observations do not assert that the entire site is currently defect-free.

Automated axe checks cover supported rules and attach incomplete results requiring manual review. Chrome mobile emulation does not establish physical-device or Safari coverage. Screenshots, traces and generated reports stay outside committed source and are retained as CI artifacts for 14 days; this public repository contains selected test code, case studies and concise result summaries.

For the release process, see [the QA release checklist](docs/release-qa-checklist.md). It separates owner acceptance, automated evidence, deployment and installed-site verification.

## GitHub Actions

The automatic QA-repository PR/push gate is separate from installed-site verification: it runs environment configuration regression checks, synthetic fixture checks and Jira intake unit tests, not product acceptance tests. See [Lightning CI](docs/lightning-ci.md) for scope and limitations.

[Smoke and regression (manual live)](https://github.com/cherylrowell-stack/bysightalone-qa/actions/workflows/qa.yml) runs only through manual workflow dispatch. Supply the independently checked deployed release identifier in `reported_build` (not the PR SHA). Select smoke-regression or the focused QA Vault suite. The workflow installs locked dependencies and Chrome, Firefox and WebKit on Ubuntu with Node 24. It runs the selected read-only checks with one worker and no retries; QA Vault checks repeat three times. API checks execute once on desktop. Side quest and Writing release checks retain their Chromium-only scope.

[Performance (manual)](https://github.com/cherylrowell-stack/bysightalone-qa/actions/workflows/performance.yml) also requires `reported_build`. It repeats performance tests three times on each selected project with one worker and no retries. Live-site network variability means these results do not gate normal pushes/PRs.

Both workflows retain HTML reports, JUnit results, metric attachments and failure screenshots/traces as downloadable artifacts for 14 days, including when tests fail unless cancelled. They use read-only repository permissions and no site credentials or deployment steps. Full-page accessibility scans remain available through `npm run test:a11y`; the known target-size issue is not suppressed or included in the smoke/regression selection.

To reproduce the smoke/regression selection locally, explicitly set `BASE_URL` to a verified, approved target and run `npm run test:ci -- --retries=0`. Production runs require explicit authorisation and must remain read-only and low-rate. These checks do not deploy or preview PR code. The operator-entered build identifier is a label, not independent proof of deployed byte identity. A site/network outage can fail a run. Workflow structure follows [Playwright CI guidance](https://playwright.dev/docs/ci-intro) and [GitHub workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).

## Artwork browser draft

The optional artwork list and shareable-detail proposal has its own test-only configuration. See [the draft coverage and run instructions](docs/artwork-browser-draft.md) before running `npm run test:artwork-draft`. It requires the saved HTML file, its recorded SHA256 and an explicit loopback URL; the runner never defaults to production. The existing smoke/installed-release workflows are unchanged.

The five configured projects cover desktop Chromium, Firefox and WebKit plus mobile Chromium/WebKit emulation, with three repetitions and no retries. Configured projects are not proof that their runtimes were available or that the tests passed. The [27 December fix-verification record](results/2026-12-27-artwork-browser-fixes.md) records all 26 scenarios passing in Firefox across 78 executions, with no retries or skips, after correcting both draft defects. The [original findings](results/2026-12-27-artwork-browser-draft.md) remain historical evidence. Other engine/manual coverage gaps remain; this is not a deployed-release result.

## Core smoke coverage

`npm run test:smoke` exercises the main public journeys on both viewports. The checks use the current page content for the selected journal article, preserve review ordering when loading more, verify external review destinations without opening third-party sites, and assert actual HTTP 404 responses rather than accepting a missing-page message served with HTTP 200. Map preview checks confirm the selected image loads and that its full-size link points to the expected artwork.

Files: [page/navigation smoke](specs/smoke.spec.js), [Writing flows](specs/writing.spec.js), [Artwork flows](specs/artwork-flows.spec.js). Existing [Tonberry regressions](specs/tonberry.spec.js) cover that specific artwork across navigation and deck selection. All core checks carry `@smoke`, so the manual live smoke/regression selection includes them. Performance checks remain separate.

Latest core smoke validation: **47 passed, 5 intentional API skips** in the historical automatic selection on desktop/mobile. See [coverage and validation details](results/2026-12-05-core-smoke.md).

## Firefox and WebKit

Desktop Firefox and WebKit now run the core smoke and artwork regressions in the manual live smoke/regression workflow, alongside the existing Chrome projects. Use `npm run test:firefox` or `npm run test:webkit` locally after `npx playwright install --with-deps firefox webkit`. API contracts remain covered by desktop Chrome; performance measurements remain Chrome-only because the throttling uses CDP. WebKit engine coverage is not a test of installed Safari or physical iOS devices.

Firefox compatibility: Playwright is pinned to 1.63.0 while investigating the upstream Firefox ARIA crash in 1.65.x. See [runtime investigation](case-studies/firefox-runtime.md). Do not update the package and browser binaries independently.

## Side quest regression

`npm run test:sidequest` runs five focused cases on desktop Chrome and mobile touch emulation (ten executions). It reads the installed addon on the public site without injecting replacement application code. Controlled artwork choices and a delayed image fixture change only browser state. The `@sidequest` cases are also selected by `npm run test:ci`; their current engine scope is Chromium.

Open its focused HTML report with `npx playwright show-report playwright-report/side-quest`.

Set `BASE_URL` to use a compatible staging site. If an installed Chrome browser is unavailable, `BROWSER_EXECUTABLE_PATH` can select another Chromium binary for the focused configuration. Restricted execution environments can use `SIDE_QUEST_RELAY=1` with their existing outbound proxy; transport responses remain unchanged and TLS verification stays enabled.

## Writing release regression

`npm run test:writingpolish` runs three cases on desktop Chrome and mobile touch emulation (six executions). It checks the installed Writing update on the live site: carousel/card/button alignment, image-only archive highlighting, review hero/frame/spacing and search controls, shared A/B/X/Y letters, tags, palette transitions and reduced-motion image styling.

The `@writingpolish` tag is selected by `npm run test:ci`; its current engine scope is Chromium. Open the focused HTML report with `npx playwright show-report playwright-report/writing-polish`.

The focused configuration accepts `BASE_URL` for a compatible staging site and `BROWSER_EXECUTABLE_PATH` for another installed Chromium binary. Restricted environments may set `WRITING_POLISH_RELAY=1` to relay unchanged resources through their existing trusted outbound proxy. TLS verification stays enabled, and the tests do not inject replacement application code or deploy to WordPress.

## User journeys

See [the journey and coverage map](docs/user-journeys.md) for reading, review discovery, artwork exploration, keyboard navigation and recovery paths. New journey checks cover keyboard entry, pause-menu focus/navigation and archive pagination boundaries. Broader network-resilience and non-functional checks have been brought across from the site suite; run them with the full suite. The map explicitly identifies manual and outstanding coverage.

## Latest-article and mobile atlas regression

`npm run test:moonlit` runs ten installed-site cases on desktop Chromium, mobile Chromium touch emulation and desktop Firefox. The narrow hero/atlas and project-CTA checks also exercise 393px and 320px layouts in Firefox. This adds 30 executions in its focused configuration, including review filtering/loading; WebKit is outside this component's validated scope. A phone-width desktop Firefox window is not a mobile Firefox device test.

[Moonlit release regression](https://github.com/cherylrowell-stack/bysightalone-qa/actions/workflows/moonlit-release.yml) runs only through manual workflow dispatch with a required operator-verified deployed release identifier, one worker and no retries. It retains reports, JUnit/JSON evidence, screenshots and traces for 14 days. These tests read the installed public site; the workflow does not deploy the application or validate PR candidate code. The existing smoke/regression workflow remains separate.

The focused configuration accepts `BASE_URL`, `BROWSER_EXECUTABLE_PATH` for a Chromium binary, and `MOONLIT_RELAY=1` for an existing trusted outbound proxy. Responses are relayed unchanged with TLS verification enabled. No candidate application code or WordPress credentials are used.

