# Verifying a responsive Writing-page release

## Problem and investigation

The Writing page combined older archive styles with the site's Moonlit interface. More Poetry was left-aligned, its carousel arrows were offset from the cards, and its Read poem buttons had an inconsistent bottom edge. Shared controller letters and tags needed alignment checks across pages. The Corporal Kitty archive also retained purple surfaces and alternating section backgrounds; a hero fade covered the lower frame.

The investigation compared the rendered interface and the rules contributing to it. Several theme/plugin layers affected the same controls and backgrounds. The carousel's position label also occupied space that made positioning arrows against the entire container unreliable. These were presentation problems with existing reading and search flows, so verification needed to cover both appearance and continued interaction.

## Change under test

Writing Polish **0.1.0** centres and enlarges More Poetry, aligns its arrows with the card row, rounds the cards, and matches their CTAs to featured poetry. Shared A/B/X/Y circles and journal/article/word-game tags use consistent alignment. The Writing archive highlights artwork without adding a halo behind the whole card.

The review hero draws its frame above the fade and separates the introduction from its closing sentence and CTA. Review content is vertically centred while remaining left-aligned. Review cards and form fields use blue surfaces, with more room above Load more reviews and one continuous page background. The existing red/green palettes remain available.

This was delivered as a small theme-specific WordPress addon. The QA portfolio contains tests and release evidence; it does not install or deploy that addon.

## Test design

[The installed-site spec](../specs/writing-polish.spec.js) has three cases executed on desktop Chrome and mobile touch emulation: six executions.

| Case | Observable checks |
| --- | --- |
| Poetry carousel and CTAs | Heading centred in the viewport; larger label; arrow centres match the card row without overlap or horizontal page overflow; rounded corners; matching button outlines/backgrounds; previous/next scrolling and disabled states. |
| Writing and review archive | Artwork brightens without a card-container shadow; hero frame sits above the fade; paragraph and CTA gaps; left-aligned, vertically centred review content; consistent blue section backgrounds; load-more clearance; result counts, title search and platform filtering. |
| Shared controls and tags | All A/B/X/Y letters are represented in consistently sized/aligned circles; tags fit their containers on Home, Writing and an article; all six main pages and the article avoid horizontal overflow; blue/red/green transitions and reduced-motion image styling work. |

The tag check requires actual tags on Home, Writing and the selected poem, preventing an empty selector result from passing. Pages without tags still receive the horizontal-overflow check. Image-highlight assertions wait for the transition to settle. Search and load-more checks exercise the existing controls rather than changing the DOM to produce expected results.

The review-card wording was interpreted as a vertically centred block with left-aligned text. That interpretation is recorded alongside its geometry assertions. Icon checks measure circle size, font and alignment; they are not a pixel-perfect assessment of glyph shapes.

## Release and production verification

The source review workflow passed before the update was approved and merged. Version **0.1.0** was then installed and activated on WordPress on **14 December 2026**. The deployed public CSS and JavaScript matched the reviewed candidate, and the site cache was purged. Six checks of the installed production addon passed after deployment. The live layout and desktop/mobile screenshots were also reviewed during that release.

The portfolio tests were subsequently adapted to this repository and run independently. [The dated record](../results/2026-12-14-writing-polish.md) separates the original production verification from the fresh portfolio run. [The machine-readable summary](../results/2026-12-14-writing-polish.json) records runtime, spec hash, individual results and the deployed asset checksums.

```sh
npm ci
npm run test:writingpolish
```

The `@writingpolish` cases are also selected by the automatic smoke/regression workflow. They explicitly skip Firefox/WebKit until this component has been validated on those engines. Existing review-search smoke cases remain in [writing.spec.js](../specs/writing.spec.js).

## Limits

These are focused component/layout checks on the live site, with no replacement HTML, CSS or application JavaScript injected. They do not certify the entire website, establish physical-phone/Safari coverage, or replace manual keyboard, screen-reader and text-zoom review. The reduced-motion assertion covers the archive image transition, not every animation. Palette transitions are checked within the current page; persistence across reloads remains separate coverage.

The 14 December review fixture contains 70 archived reviews, including two Halo matches. Intentional content changes may require updating those assertions. Screenshots and reports stay outside committed source. The portfolio push triggers a broader CI selection; its outcome is separate from the local component result. No formal GitHub Release/tag is claimed by this case study.
