# Home visual regression — candidate-only draft

Two reusable cases: a home section heading uses an approved colour and matches another section heading; an article card's hover text uses an approved readable colour, then returns to its initial state. Exact product colours, selectors and candidate build are not known yet. These tests do not alter the website. The synthetic oracles exercise positive and negative examples, not real site markup or acceptance.

## Execution gate

Use a reviewed local product candidate, not the synthetic fixture, not the live site. Provide a runner-owned /qa-candidate.json endpoint returning {"kind":"product-candidate","sha":"<actual full commit SHA>"}; verify this source/build mapping independently before running. The endpoint is a consistency gate, not proof of provenance. Set up the local candidate to serve its required assets from its own origin. External browser requests are blocked.

Put a private contract in ignored jira-local/ (never commit the real ticket or screenshots). Example shape, invented values:

```json
{
  "approved": false,
  "target": "http://127.0.0.1:8080",
  "sha": "0000000000000000000000000000000000000000",
  "headingName": "Example section",
  "referenceHeadingName": "Example sibling",
  "headingColor": "rgb(200, 100, 30)",
  "hoverTargetSelector": "[data-testid=example-card]",
  "hoverTextSelector": "[data-testid=example-caption]",
  "hoverColor": "rgb(250, 170, 80)"
}
```

Review the actual site candidate and the intended palette, then replace every example field. Use the exact approved computed RGB values (not a guess); check all intended cards separately by varying the reviewed contract. Set approved true only after this review. From the checkout run:

```sh
QA_VISUAL_CONTRACT_FILE=jira-local/home-visual.json npm run test:home-visual
```

On PowerShell set $env:QA_VISUAL_CONTRACT_FILE='jira-local/home-visual.json' and run npm run test:home-visual. No CI dispatch for product tests yet. The heading check covers five emulated configurations; hover is desktop only (three engines); three repetitions each, no retries. Reports and screenshots remain private. Test discovery for the synthetic suite now checks 195 executions (including network fault cases), including deliberate bad-colour mutations.

## Exploratory charters (planned)

| Charter | Time box | Explore | Evidence |
| --- | --- | --- | --- |
| EX-01 Colour and interaction states | 20 min | Default and alternate palettes, heading consistency; normal/hover/focus/visited states, pointer leaving card, keyboard tab, touch without stuck hover; readability against actual background including gradients, contrast with manual review | screenshots by palette and state, computed colours, keyboard notes |
| EX-02 Responsive boundaries | 20 min | 320px, portrait/landscape, 200% zoom, long titles, no clipping, overlap or horizontal overflow, touch target size | viewport and browser evidence, reproduction |
| EX-03 Network resilience | 20 min | Candidate only: simulate missing image, aborted request, delayed response and first-party API 500/429 via route mocks; recover, verify no stale states, record console/network errors | controlled mocks and expected vs observed fallback |
| EX-04 Visual regression baseline | 15 min | Freeze content, fonts, palette and animation; capture approved component baselines separately per engine/viewport; review image diffs; do not auto-update snapshots | approved fixed candidate SHA and baseline metadata |

These charters supplement existing smoke, accessibility, loading/network and palette tests; do not repeat entire runs unnecessarily. Touch and keyboard interaction, contrast against gradients/images, and physical devices need manual assessment. A fixed colour alone does not establish accessibility. No production execution or Jira edits.
