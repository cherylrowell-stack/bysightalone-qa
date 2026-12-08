# Releasing and testing a responsive sliding puzzle

## Problem and investigation

The homepage's artwork puzzle needed a larger panel, clearer controls and better fitting for artwork with different proportions. The first enlargement added padding around the existing content, so the outer panel grew while the artwork stayed small. The original square grid also mapped rectangular source images into square tiles.

The investigation separated panel dimensions from the space available to the actual artwork. It also identified a shared button-hover rule that made the close control glow as a box, rather than highlighting the X itself.

## Change

The production update uses a roughly 486 px desktop panel with 28 px padding, allowing about 410 px of artwork width. Portrait artwork can reach 520 px in height when the screen has room. The title, artwork name, tile labels, move counter, New puzzle button and help text scale with the board.

The corner SIDE QUEST label was removed. The inset close X matches the warm title text and has a character glow on hover or keyboard focus. The artwork frame uses the original light blue, with the site's existing palette equivalents. How to play has a desktop hover highlight and keyboard focus state.

The board derives its aspect ratio from each full artwork's natural dimensions. Rectangular tiles preserve the image proportions in both puzzle and complete-image modes. Short screens can scroll within the panel. Image-load callbacks are checked against the current selection, and the fitting attaches again when the site's navigation replaces the home-page content.

## Test design

[The live regression spec](../specs/side-quest.spec.js) contains five cases, each executed on desktop Chromium and mobile touch emulation:

| Case | Verification |
| --- | --- |
| Content sizing and presentation | Artwork itself fills at least 400 px of desktop width; enlarged text/controls, frame colours, close hit area and screen bounds are correct. |
| Image fitting and reveal | Real portrait and landscape files retain their proportions in the board, tiles and complete-image view across new puzzles. |
| Controls and recovery | A neighbouring tile moves and increments the count; mobile uses a tap. Help, desktop hover effects, close, focus restoration and Escape work. |
| Navigation and short screens | Returning from Artwork creates one working puzzle, and a short viewport can reach the help/reveal controls. |
| Delayed image completion | A previous portrait image finishes after a newer landscape selection; the newer ratio remains active. |

Two details were tightened while preparing the public portfolio. The earlier source-suite fitting pair contained two landscape images. The portfolio test uses [Dragon Study](https://bysightalone.blog/wp-content/themes/bysightalone-moonlit/assets/images/art-9.webp), 843 × 1210, and [Geometric Crest](https://bysightalone.blog/wp-content/themes/bysightalone-moonlit/assets/images/art-8.webp), 849 × 600, and explicitly checks their orientations. The delayed-image assertion now waits for the older fixture to load and for browser rendering to settle before checking the final ratio.

Those changes improve the evidence behind the case names. A passing assertion while the old request is still pending would not establish that a stale callback cannot overwrite the new selection.

## Release verification

Addon version **0.1.1** was installed and activated on WordPress on **8 December 2026**, after owner approval. The package matched its merged source, the public CSS and JavaScript returned HTTP 200 and matched that source, and the page cache was purged. The live puzzle was also opened for visual review.

The portfolio checks exercise the installed addon. They do not inject replacement application HTML, CSS or JavaScript. Selecting representative artwork and creating delayed SVG fixtures changes browser state only; no WordPress content is published or edited by the suite.

See [the dated execution record](../results/2026-12-08-side-quest.md) and [machine-readable summary](../results/2026-12-08-side-quest.json) for results, runtime and validation sequence.

```sh
npm ci
npm run test:sidequest
```

The `@sidequest` cases also run in the automatic smoke/regression selection on Chromium. Firefox and WebKit explicitly skip this component until validated on those engines.

## Limits

This is focused release coverage, not a full-site certification or a screenshot-baseline comparison. Physical devices, Safari, Firefox/WebKit, screen readers and complete keyboard tile-movement testing remain outside the recorded run. Existing full-page accessibility findings remain open. The source image's resolution limits its available detail; fitting preserves proportions rather than inventing image detail.
