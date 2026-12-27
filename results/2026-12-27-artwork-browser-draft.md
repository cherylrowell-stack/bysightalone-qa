# Artwork browser draft QA — 27 December 2026

The current outcome is **24 of 26 scenarios passing in Firefox**, each evaluated three times. Two product defects remain. **This is not full sign-off, a live-site result or a deployment.** The map caption/note alignment, smaller mobile heading and 320px geometry checks pass.

## Exact candidate and source

- Target: the actual standalone `Moonlit-Artwork-Browser-Draft-1.html`, saved revision 3, **7,258,845 bytes**.
- Candidate SHA256: `fc9dcd15f48f2b43e892949ed7a0e5b412f19e9385e15014b6abe088e3b3c4c1`.
- The loopback server's HTTP response matched these saved bytes before each run. No replacement product script, synthetic artwork implementation or public-site fallback was used.
- QA base: `2aa2cc935191332893fe8c8d5a148fd90bbb12e8`; initial test commit: `e835cf6a3f39c10cc33b66922100cc27787e0671`; corrected test commit: `1cc838dfedde6b7c5f0d5fe8d66fffd361547ca5`.
- Corrected spec SHA256: `7e4f455b46358b5750224f103cae978894959eeba857b2e3d91732752ffa1348`.
- Runtime: Node 24.24.0, Playwright 1.63.0, Firefox 155.0/build 1543, Debian 13.7 x86_64. Main viewport: 1440 × 900; responsive assertions additionally exercise 320, 393, 600 and 768px widths. These are resized browser layouts, not physical-device or touch results.
- Execution: Codex-assisted automation. No new owner manual acceptance is claimed. The product HTML, live WordPress installation, Jira and deployment settings were unchanged.

## Runs and the corrected test oracle

| Run | Scope | Passed | Failed | Skipped | Retries | Duration |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Initial Firefox diagnostic | 26 cases, once | 23 | 3 | 0 | 0 | 113.8s |
| Full Firefox confirmation | 26 cases × 3; started 27 December 2026 18:03:58 GMT | 69 | 9 | 0 | 0 | 357.5s |
| Corrected keyboard retest | ADB-11 × 3 | 3 | 0 | 0 | 0 | 23.9s |

Three of the full run's failures were an incorrect keyboard-test assumption. After reverse Tab, Firefox focused the native scrollable `DIALOG` itself; the diagnostic confirmed `modalContainsFocus: true`. The test wrongly insisted on the final button. The correction retains the actual requirement: focus stays within the dialog, forward Tab traversal remains contained, Escape closes it and focus returns to its artwork link. All three corrected retests passed; the product code was not altered to obtain a pass.

The **current consolidated case outcome** replaces only those three invalid oracle failures: 24 scenarios passed and two failed, with three executions per scenario (72 passing and six failing executions). This combines the unchanged confirmation cases with the targeted keyboard retest; **it is not presented as one clean 78-test run**. Every current case was consistent across its three executions, with no retry or skip. Repetition does not prove absence of all intermittency.

An early combined engine attempt was stopped after Chromium failed to launch. Its JSON reporter did not flush; the stale prior probe summary was labelled and excluded. No acceptance totals are taken from that attempt. The WebKit probe also stopped before product interaction. Browser availability failures are environment blocks, not website defects or passes.

## Confirmed product findings

| Finding | Expected | Observed | Reproduction and impact |
| --- | --- | --- | --- |
| DRAFT-01 · Accessible artwork labels | Accessible card names contain their visible title/action wording | Axe reports `label-content-name-mismatch`, serious impact, on all 19 list cards | Open List and run the ADB-22 list scan. Card `aria-label` values such as `View Koi` omit visible wording such as `View artwork`. This can affect speech-input users. Failed 3/3; retain the failing check. |
| DRAFT-02 · Malformed artwork fragment | Invalid fragment encoding is handled without an uncaught error | Opening `/#artwork-%` throws `malformed URI sequence` during fragment decoding | Run ADB-21. Search still returns Koi afterwards, so this is an error-handling defect, not a total browsing failure. Valid direct links, reload and history checks passed. Failed 3/3. |

Proposed next work: align the card's accessible name with its visible text and handle invalid fragment decoding safely, then retest the edited draft using its new checksum. These changes are not included in this test-only branch. No Jira severity class or workflow transition has been invented or applied.

The [WAI modal-dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) informed keyboard expectations. The [HTML focus model](https://html.spec.whatwg.org/multipage/interaction.html#sequential-focus-navigation) and the recorded native focus target informed correction of the test oracle. The passing keyboard check is not a manual screen-reader audit.

## What passed

The passing checks cover all 19 thumbnails; the 17 original/two generated labels; exact category membership and totals; mixed-case/whitespace searches; filter intersections; empty-state recovery; map/list state; hover previews; mouse-opened artwork details; representative original/generated artwork fields; X/return/Escape dismissal and focus restoration; direct valid anchors, reload and browser history; proposed-link text and copy feedback/fallback; all three map palettes; image containment; the centred map instruction and totals; 320px fit; smaller mobile eyebrow text; and Phone preview geometry. The map and dialog supported axe scans passed; the list scan remains failed. Axe incomplete results, including contrast items requiring manual review, are retained rather than treated as passes.

The Firefox copy check validates the exact proposed URL and success/fallback UI. Reading the actual clipboard payload is covered only by the Chromium branch of that test, which was blocked in this environment. Public WordPress artwork URLs remain explicitly proposed; they are not published destinations and were not visited by these tests.

## Engine and integration gaps

| Configured project | Actual outcome |
| --- | --- |
| Desktop Firefox | All 26 cases evaluated; three repeats, with the keyboard case superseded by its corrected retest |
| Desktop Chromium | Google Chrome 159.0.8154.112 could report its version, but OS socket permissions prevented browser launch; no product acceptance evidence |
| Mobile Chromium | Not executed after the shared Chromium launch block; responsive Firefox resizing does not replace touch emulation |
| Desktop WebKit | One startup probe blocked by missing `libgtk-4.so.1` and `libgraphene-1.0.so.0`; system package installation lacked privileges |
| Mobile WebKit | Not executed because the same WebKit host prerequisites were unavailable |

The default five-project configuration discovers 390 executions, but discovery is not execution. No engine was silently replaced, skipped to make the run green or counted as covered. Physical phones, installed Safari, screen readers, manual visual approval, actual clipboard behaviour in other browsers, performance and eventual WordPress integration remain unverified. Existing live-site regressions cannot establish this unpublished draft's behaviour and were not run as a substitute.

## Reproduce and inspect evidence

Follow [the setup and acceptance map](../docs/artwork-browser-draft.md) for the three required environment variables and saved-file checksum. The completed confirmation command was:

```sh
npm run test:artwork-draft -- --project=draft-desktop-firefox --repeat-each=3 --retries=0 --workers=1
```

After correcting only ADB-11, the affected command was:

```sh
npm run test:artwork-draft -- --project=draft-desktop-firefox --grep ADB-11 --repeat-each=3 --retries=0 --workers=1
```

Three separate preflight checks also passed: production URLs refused, non-loopback URLs refused, and mismatched candidate hashes refused. These are infrastructure checks, not additional UI case passes. New JavaScript syntax checks passed.

Raw JSON/JUnit, screenshots, traces, focus diagnostics and axe results stay in ignored `test-results/artwork-draft-confirmation/` and `test-results/artwork-draft-keyboard-retest/`; their HTML reports stay in the corresponding ignored `playwright-report/` folders. The default report folder now contains only the latest targeted retest, not a green full-suite result. Raw unpublished artwork and internal paths are excluded from this public record. The [sanitised machine-readable result](2026-12-27-artwork-browser-draft.json) preserves individual current case outcomes and separate run totals.

The QA repository's automatic synthetic harness gate is a separate scope; a green harness check is not draft acceptance. No new CI job, secret, merge or deployment was added.

## Current cases

| Scenario | Current result |
| --- | --- |
| ADB-01 list contains all 19 unique artworks and every thumbnail loads | Passed 3/3 |
| ADB-02 each category has the reviewed membership and correct count | Passed 3/3 |
| ADB-03 title searches ignore case and surrounding whitespace | Passed 3/3 |
| ADB-04 category and search intersect without showing unrelated artwork | Passed 3/3 |
| ADB-05 no-match and reset recover in both views with no duplicated notes | Passed 3/3 |
| ADB-06 changing views preserves category, query and results | Passed 3/3 |
| ADB-07 map locations expose matching previews for hover or keyboard focus | Passed 3/3 |
| ADB-08 mouse or touch on a location opens the matching artwork | Passed 3/3 |
| ADB-09 detail presents Koi with image, metadata fields and draft status | Passed 3/3 |
| ADB-09 detail presents Lightning & Odin with image, metadata fields and draft status | Passed 3/3 |
| ADB-09 detail presents Tonberry with Lantern with image, metadata fields and draft status | Passed 3/3 |
| ADB-10 X, back-to-collection and Escape close and restore list focus | Passed 3/3 |
| ADB-11 keyboard focus stays in the modal and Escape returns to the selected artwork | Passed 3/3 |
| ADB-12 direct artwork anchors survive reload and close without leaving the draft | Passed 3/3 |
| ADB-13 browser back and forward restore the artwork route correctly | Passed 3/3 |
| ADB-14 proposed share link is exact and copy gives a usable result or selected fallback | Passed 3/3 |
| ADB-15 each palette changes the map and UI without breaking image proportions | Passed 3/3 |
| ADB-16 hover instruction and collection note centre beneath the map at responsive widths | Passed 3/3 |
| ADB-17 A world of your own is smaller on mobile while the intro remains readable | Passed 3/3 |
| ADB-18 list, map and long-title detail fit a 320px viewport | Passed 3/3 |
| ADB-19 Phone preview switches the collection into one column without clipping | Passed 3/3 |
| ADB-20 unknown artwork anchors leave the collection usable | Passed 3/3 |
| ADB-21 malformed artwork anchors do not crash the browser controls | Failed 3/3 |
| ADB-22 detail passes supported automated WCAG A/AA checks | Passed 3/3 |
| ADB-22 list passes supported automated WCAG A/AA checks | Failed 3/3 |
| ADB-22 map passes supported automated WCAG A/AA checks | Passed 3/3 |
