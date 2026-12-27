# Artwork browser draft regression

This suite tests the actual standalone **Moonlit-Artwork-Browser-Draft-1.html**, before integration into WordPress. It does not substitute a synthetic implementation for the draft, test the public Art page or establish that a WordPress release works.

The reviewed inventory has 17 original pieces and two generated artworks. Materials, technique and inspiration copy remains provisional; proposed public artwork links are not published routes yet.

## Target and execution safeguards

The runner requires all three inputs below. Its loopback-only server reads the supplied HTML without editing it. Before browser tests run, the global setup hashes the HTTP response and checks that its bytes exactly match the independently recorded file checksum. There is no production fallback, no directory browser and no form submission. Browser requests to other origins are blocked and fail the test if attempted.

The test code is CommonJS and stays separate from installed-site tests, candidate home-visual tests and synthetic harness checks. The existing automatic synthetic CI gate is unchanged. This suite has no deployment or new CI secret.

```sh
npm ci
npx playwright install --with-deps chromium firefox webkit
export ARTWORK_DRAFT_FILE="/absolute/path/Moonlit-Artwork-Browser-Draft-1.html"
export ARTWORK_DRAFT_SHA256="cda5d753092569e7c9bfff68dda4d362f5fc1ea4234c3ba55409a2e7ff484afd"
export ARTWORK_DRAFT_URL="http://127.0.0.1:4173/"
npm run test:artwork-draft
```

That checksum identifies fixed saved revision 4, 7,258,936 bytes, reviewed on 27 December 2026. The [original revision-3 QA record](../results/2026-12-27-artwork-browser-draft.md) retains the earlier candidate identity and findings. A later product edit needs a separately recorded new checksum and a fresh affected run; do not silently replace the candidate identity merely to get a pass.

PowerShell uses `$env:ARTWORK_DRAFT_FILE='C:\path\Moonlit-Artwork-Browser-Draft-1.html'`, `$env:ARTWORK_DRAFT_SHA256='…'` and `$env:ARTWORK_DRAFT_URL='http://127.0.0.1:4173/'` before the same npm command. Use the complete checksum above instead of the ellipsis. The test runner manages the test server; do not start another server on that port.

An installed Chromium-family browser may be selected using `BROWSER_EXECUTABLE_PATH`. Record its real name and version, rather than calling every Chromium executable Google Chrome. Playwright and its Firefox/WebKit builds remain pinned together by the lockfile.

## Acceptance and coverage map

| Cases | Behaviour checked |
| --- | --- |
| ADB-01–02 | Complete unique inventory, all 19 thumbnails load, image containment, original/generated labels, exact category membership and totals |
| ADB-03–06 | Mixed-case/whitespace searches, category/query intersections, no-match/reset recovery, map/list state retention, one visible collection note |
| ADB-07–08 | Desktop hover or keyboard preview matches its marker; mouse or emulated touch opens the matching detail |
| ADB-09 (three examples) | Koi, Tonberry and Lightning detail images, type labels, three metadata fields and provisional-copy status |
| ADB-10–11 | X, return and Escape dismissal; focus return; modal keyboard containment |
| ADB-12–14 | Direct and encoded-valid anchors, reload, browser back/forward, exact proposed public link, copy success or a genuinely selected manual-copy fallback |
| ADB-15 | Three palette/map variants, real image decode and unchanged source proportions |
| ADB-16–19 | Map instruction and note alignment, smaller mobile eyebrow, 320px overflow/long-title modal, Phone preview |
| ADB-20–21 | Unknown artwork anchors, malformed percent/UTF-8 fragments and recovery from an open dialog without runtime errors |
| ADB-22 (three surfaces) | Supported automated WCAG A/AA checks on list, map and artwork dialog, including incomplete results for manual review |

There are **26 distinct scenarios**. The default configuration has five emulated projects and three independent repetitions: **390 configured executions**, one worker, zero retries. Discovery is not execution evidence; consult the dated result record for actual results, unavailable engines, errors and exclusions.

## Reports and repeatability

Run one project using `npm run test:artwork-draft -- --project=draft-desktop-firefox`. The default three repeats and zero retries still apply. For an initial diagnostic run, explicitly use `--repeat-each=1` and record it separately.

HTML reports live in ignored `playwright-report/artwork-draft/`; JSON/JUnit, failure traces and screenshots live in ignored `test-results/artwork-draft/`. Open the HTML report with `npx playwright show-report playwright-report/artwork-draft`. These may contain the unpublished draft artwork; do not put raw artifacts in the public repository. Only sanitised summaries belong in `results/`.

An unavailable browser or missing operating-system dependency is an environment block, not a product failure and not a pass. Do not silently skip it, replace an engine under the same project name or combine initial/confirmation runs as unique case coverage.

Passing the automated selection does not establish that the feature is fully defect-free or production-ready. Physical phones, installed Safari, screen readers, manual visual approval, clipboard availability in the user's browser and the future WordPress integration need separate review. No product fixes, Jira changes, merge or deployment are included in this test-only work.
