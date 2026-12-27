# Artwork browser draft fixes — 27 December 2026

**Both confirmed draft defects are fixed. All 26 Firefox scenarios passed in one complete run of 78 executions, with zero retries and zero skips.** A separate focused run also passed 9/9. These are standalone draft results; the live WordPress site is unchanged.

## Candidate and traceability

| Item | Tested value |
| --- | --- |
| Product | `Moonlit-Artwork-Browser-Draft-1.html`, saved revision 4 |
| Candidate bytes | 7,258,936 |
| Candidate SHA256 | `cda5d753092569e7c9bfff68dda4d362f5fc1ea4234c3ba55409a2e7ff484afd` |
| QA test commit | `45f9ee1a637164fcdb691aeb893afa3b1fb2da53` |
| Test spec SHA256 | `b60799d47a5bf904abe79094a7a5be55c8a0eb84981786032c0de175c15bab69` |
| Runtime | Node 24.24.0; Playwright 1.63.0; Firefox 155.0/build 1543; Debian 13.7 x86_64 |
| Layouts | Desktop 1440 × 900; responsive assertions also resize to 320, 393, 600 and 768px |
| Target | Explicit local HTTP preview, with saved-file and HTTP-response byte identity checked before execution |

The product is a private saved HTML draft rather than a WordPress source commit. The independently recorded candidate checksum identifies the exact artifact. The public QA branch contains tests and sanitised evidence, not the unpublished product HTML or its embedded artwork.

## Fixes and focused verification

| Finding | Change | Evidence |
| --- | --- | --- |
| DRAFT-01 · Artwork card label mismatch | Removed the conflicting accessible-name override so the card's visible wording supplies its accessible name | The unchanged ADB-22 list accessibility assertion passes. All 19 cards remain present with loaded thumbnails and correct category/type labels. |
| DRAFT-02 · Malformed artwork link error | Decode the fragment once and handle invalid encoding by returning safely to the collection | ADB-21 now covers `%`, `%2` and `%E0%A4%A`, including invalid navigation from an already-open artwork panel and subsequent recovery. No unexpected page error is accepted. |
| Valid-link regression protection | Added the encoded-valid `ko%69` artwork fragment to ADB-12 | It opens Koi, survives reload and closes back to the collection; original valid Koi/Lightning routes also pass. |

The original failing assertions were retained. The previous native-dialog test correction remains a test-oracle correction, not a product fix. The [earlier draft QA record](2026-12-27-artwork-browser-draft.md) and [its machine-readable evidence](2026-12-27-artwork-browser-draft.json) remain historical records; their original failures were not rewritten as passes.

## Completed runs

| Run | Selection | Passed | Failed | Skipped | Retries | Duration |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Focused fix verification | ADB-12, ADB-21 and ADB-22 list, each repeated 3 times | 9 | 0 | 0 | 0 | 55.1s |
| Full Firefox regression | All 26 scenarios, each repeated 3 times | 78 | 0 | 0 | 0 | 275.8s |

The full run started 27 December 2026 18:20:33 GMT, using one worker. The focused result is separate evidence, not nine additional unique scenarios. Unlike the earlier consolidated result, the new **78/78 is one complete full-suite run**. There were no skipped, flaky or retried results in this selection; three repetitions do not prove that all intermittency is impossible.

The full run includes the map/list switch, filters/search/reset, all images, details and original/generated labels, three palettes, keyboard focus/close behaviour, copied-link UI/fallback, valid/unknown/malformed fragments, reload/history, responsive clipping and supported axe checks. The centred map instruction/totals and smaller mobile eyebrow still pass.

```sh
npm run test:artwork-draft -- --project=draft-desktop-firefox --grep 'ADB-12|ADB-21|ADB-22 list' --repeat-each=3 --retries=0 --workers=1
npm run test:artwork-draft -- --project=draft-desktop-firefox --repeat-each=3 --retries=0 --workers=1
```

Set the three explicit candidate inputs described in [the run instructions](../docs/artwork-browser-draft.md) before either command. The server rejects other origins and the preview must match the recorded artifact; the suite never defaults to production.

## Scope and remaining gaps

Chrome launch was blocked by OS socket permissions and WebKit by missing host libraries during the original matrix investigation. Those limits have not changed or been bypassed. Neither those engines nor mobile touch emulation is counted as covered by this Firefox run. Responsive resizing is not a physical-device test. Installed Safari, screen readers, manual visual approval, performance and future WordPress integration still need separate verification. The actual clipboard payload is read only by the Chromium branch of the copy test, so it remains unverified here; Firefox copy feedback/fallback is covered.

Supported automated axe checks passed on list, map and dialog. Incomplete results remain in the private attachments for manual review, including colour-contrast questions; a passing automated scan is not a complete accessibility audit. Proposed public artwork URLs are still explicitly unpublished.

The existing synthetic GitHub CI jobs `browser-fixture` and `intake` succeeded for tested code commit `45f9ee1a637164fcdb691aeb893afa3b1fb2da53`: [workflow run](https://github.com/cherylrowell-stack/bysightalone-qa/actions/runs/52151566132). Their scope is the QA harness, not this product draft. No new CI secret, deployment, main-branch merge or Jira update was made.

## Evidence and review

Raw JSON/JUnit, axe attachments and reports are preserved in ignored `test-results/artwork-draft-fixes-focused/`, `test-results/artwork-draft-fixes-full/` and their matching `playwright-report/` folders. Only the [sanitised summary](2026-12-27-artwork-browser-fixes.json) is committed publicly. The original failed run and keyboard retest remain separately preserved.

Recommendation: both recorded defects can be treated as fixed in this exact draft. Keep QA PR #5 in draft for owner review and the outstanding browser/manual coverage. No production readiness or live deployment is asserted.

## Full scenario results

| Scenario | Result |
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
| ADB-21 malformed artwork anchors recover without runtime errors | Passed 3/3 |
| ADB-22 detail passes supported automated WCAG A/AA checks | Passed 3/3 |
| ADB-22 list passes supported automated WCAG A/AA checks | Passed 3/3 |
| ADB-22 map passes supported automated WCAG A/AA checks | Passed 3/3 |
