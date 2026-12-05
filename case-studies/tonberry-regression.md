# Restoring a missing artwork across map and collector deck

## Symptom and diagnosis

A regression check searched for `Tonberry` and expected the `Tonberry with Lantern — Creatures` marker. Both desktop and mobile returned zero markers. Other searches, including Koi, still worked.

The existing WordPress media attachment was available, but the Artwork page's inventory omitted it. The map and collector deck both derived their items from this inventory. This distinguished missing inventory data from a broken search implementation or missing image file.

## Fix

The existing Tonberry media item was restored to the Creatures inventory before the deck and map initialised. The entry includes the artwork title, descriptive image alternative text and full-size image destination. Duplicate detection checks existing captions and image paths so a later server-rendered entry does not add a second copy.

The change was deployed to WordPress on 4 December 2026 as script version 1.0.23, with a cache purge. WordPress confirmed both saves. The deployed script matched the tested source after normalising editor line endings and trailing whitespace.

## Regression coverage

[tonberry.spec.js](../specs/tonberry.spec.js) runs against the real site with no replacement script:

1. Search narrows the map to one correctly named marker; mouse or touch opens the preview, its real image loads, the full-size destination is correct, and closing hides the preview.
2. Creatures filtering hides the marker; reset restores it; selecting the Tonberry deck thumbnail updates the image and accessible name. Axe checks visible label/name matching.
3. Returning through homepage navigation twice preserves one inventory entry and one marker.

```sh
npm run test:tonberry
```

## Evidence and limits

The deployment run passed all six focused executions across desktop and mobile emulation, followed by six existing Tonberry/artwork-link regressions. These were targeted checks; the full suite was not rerun after deployment. The earlier colour-theme target-size accessibility finding remained open.

See [the portfolio validation record](../results/2026-12-05.md) for a fresh live verification while publishing this case study. Chrome touch emulation does not replace physical iOS/Android, Safari, screen-reader or voice-control testing.
