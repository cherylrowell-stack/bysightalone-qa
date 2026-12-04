# Artwork link names and voice-control usability

## Problem

Automated accessibility checks flagged two Artwork links because their accessible names omitted or changed words visible on screen. The gallery displayed `Xenomorph, Queen & Egg`, while its link label used `Queen and Egg`. The rotating deck's link label omitted visible sticker text and was regenerated as the selection changed.

This affects people who identify links through their visible wording, including speech-input users. Axe reported the `label-content-name-mismatch` rule on `.art-gallery-grid > figure > a` and `.deck-poster-main`.

## Reproduction

1. Open the Artwork page and inspect the gallery caption and link's accessible name.
2. Compare the full-size deck link's visible sticker text with its accessible name.
3. Select another deck thumbnail and repeat the comparison.
4. Run the label-in-name accessibility rule on both desktop and mobile layouts.

## Change

The gallery link label now includes its exact caption followed by the full-size viewing action. The deck link label includes the visible wording, the selected artwork title and the new-tab action. Its label is rebuilt after updating the visible stickers on every selection.

The plugin's script version was incremented from 1.0.21 to 1.0.22 and the page cache was cleared so visitors receive the changed script.

## Verification

Four live checks passed across desktop and mobile after deployment. They cover the gallery caption and destination, deck selection cycles from first to second to first artwork, and axe's label-in-name rule. The checks run against the live page without replacing its script response.

The remaining colour-theme button target-size finding is recorded separately by the full accessibility scans. Automated results should be supplemented with manual keyboard, screen-reader and voice-control checks.

## Reference

[W3C WCAG Label in Name guidance](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
