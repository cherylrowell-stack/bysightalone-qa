# Verifying the latest-article, Studio and mobile atlas release

## Problem and investigation

The site owner requested a home-hero panel showing the latest published article, a clearer mobile layout, consistent controller CTAs and several Studio corrections. During review Cheryl found lower CTA labels in Firefox, arrows too close to their text, an oversized article title and a distorted mobile atlas. The existing Lightning & Odin media file also appeared to be missing from Generated Art.

The investigation separated content, layout and browser behaviour. The Lightning file was intact in the WordPress media library; its gallery entry was absent. The atlas combined a tall mobile stage with an image stretched to fill it. Controller letters depended on font baselines, and project labels needed a small Firefox-specific optical adjustment.

## Scope and acceptance criteria

| ID | Expected behaviour | Automated evidence |
| --- | --- | --- |
| ML-01 | Home shows the newest public, unprotected native post, its publication date and working permalink; navigation home does not duplicate it | Published-post API inventory; title/date/link and article/home navigation |
| ML-02 | Scroll prompt is centred; article panel, hero copy and side quest do not overlap; narrow layout has breathing room | Rendered bounds at desktop/tablet/phone widths, including 393px and 320px |
| ML-03 | One top-right sparkle remains, keyboard focus is visible, palettes and reduced motion work | Sparkle count/location, focus outline and three palette states |
| ML-04 | Article and poem return links are centred | Every current public article from the runtime inventory |
| ML-05 | Apps & Tools matches sibling hero height; project labels/arrows fit and remain aligned | Hero geometry plus project CTAs at 1440px, 393px and 320px |
| ML-06 | Shared controller letters and CTA text remain centred | Visible A/B outline bounds and label containment across key pages |
| ML-07 | Studio hint clears decoration; copy, filters and navigation align; selection still works; existing Lightning entry is restored once | Geometry, Previous/Next/filter interaction, poster/thumbnail decoding and both generated-art cards |
| ML-08 | Mobile atlas retains the correct map proportions in each palette; previews fit below the map | Image/world aspect ratio, preview bounds, image decode, search/reset and visitor interaction |
| ML-09 | Filtering to a complete review result set hides Load more; clearing search restores loading | Search Halo, verify two results and hidden action, clear and load the next page |

The four-file WordPress addon is now version **0.1.1**. It reuses the existing Lightning media and changes no saved article content. The public portfolio contains read-only tests and evidence, with no deployment credentials or installation code.

## What the broader regression found

The initial nine-case focused suite passed 27 executions. The broader workflow then reported 107 passes, six failures and 21 intentional skips. Two failures exposed a real regression: the new CTA display rule overrode the review action's hidden state. Four failures came from an older gallery test assuming Xenomorph was always first after the intentional restoration of Lightning.

[Issue #2](https://github.com/cherylrowell-stack/bysightalone-qa/issues/2) records the product defect. Version 0.1.1 preserves hidden CTA states and adds a tenth focused case for the affected review flow. The gallery test now checks all caption/name pairs and verifies the retained Xenomorph destination independently of position. Existing assertions were preserved rather than removing the failing behaviour check.

Version 0.1.1 passed the composed candidate and source CI checks before merge and installation on 16 December. Its public asset hashes matched the package. The [fresh installed CI record](../results/2026-12-16-moonlit-hotfix.md) separates the correction from the earlier passing 27-check run. The wider regression was useful coverage beyond that initial focused selection.

## Delivery and review

Cheryl supplied the requirements, reviewed the candidate, identified browser/layout defects and accepted the release. Implementation, automated test authoring/execution and evidence preparation were completed with Codex assistance. Her manual findings and browser review remain attributed to her original comment.

The site candidate was reviewed in source PR #5. Cheryl's original acceptance is linked in [the dated results](../results/2026-12-15-moonlit.md); the source repository is private, so its link may require access. Her reported Windows Chrome/Firefox/Edge and Chrome mobile-view review is separate from the automated Linux browser runs.

Cheryl authorised deployment after her acceptance. The merged package was checked against its reviewed source and checksum before installation. The existing theme and other addons were retained. Rollback consists of deactivating this addon, purging the normal cache and reloading open pages. No accessible staging copy was returned by site discovery; candidate response-substitution and an offline preview preceded the installed-site verification. This was not an activated staging test.

## Test design and reproduction

[The installed-site spec](../specs/moonlit-release.spec.js) contains ten cases across desktop Chromium, mobile Chromium touch emulation and desktop Firefox: 30 executions. The narrow atlas case also resizes Firefox to 393px and 320px. Firefox at a phone width is a desktop engine layout check, not mobile Firefox or a touch-device test.

```sh
npm ci
npx playwright install --with-deps chrome firefox
npm run test:moonlit
```

Use `BASE_URL` for a compatible staging installation. The suite reads its published-post inventory at run time. Set `BROWSER_EXECUTABLE_PATH` to use another Chromium binary when Chrome is unavailable. Restricted environments can set `MOONLIT_RELAY=1` to use their trusted proxy; it relays unchanged response bytes, retains TLS verification and does not inject candidate HTML, CSS or application JavaScript.

The assertions check rendered geometry alongside interaction, avoiding a pass from empty selectors. Screenshots and measured bounds attach to reports. Tests run without retries in the focused configuration. The old Writing controller check was adapted to read a visible key element when present, while preserving its size/alignment and A/B/X/Y presence requirements.

## Evidence and limits

See the [16 December installed hotfix record](../results/2026-12-16-moonlit-hotfix.md) and [machine-readable evidence](../results/2026-12-16-moonlit-hotfix.json), alongside the [original 15 December run](../results/2026-12-15-moonlit.md). Candidate, owner acceptance, focused and broader production results are recorded separately; their counts are not added together as unique coverage.

The checks do not certify the whole site or replace physical iOS/Android, installed Safari, screen-reader, text-zoom or full accessibility review. The focus/reduced-motion checks cover this component. The two generated-art cards and 19 atlas locations are explicit release fixtures and must be reviewed when collection content changes. API/native query edge cases such as no public posts and protected/sticky posts were covered by the source renderer's API-stub harness, not by changing live posts. No formal GitHub Release/tag or independent code review is implied by the owner sign-off.
