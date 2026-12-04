# bysightalone QA portfolio

Selected automated tests and a documented accessibility fix for [bysightalone.blog](https://bysightalone.blog/), an art and writing website built with WordPress.

## Coverage

| Area | Checks |
| --- | --- |
| Public REST API | Discovery, published posts and detail retrieval, pagination, public page slugs, structured errors |
| Accessibility | Axe scans of Home, Writing, Artwork and About using supported WCAG A/AA rules; review-search keyboard flow |
| Regression | Artwork captions match accessible names; deck labels stay correct when changing selection |

Desktop checks use Chrome at 1440 × 900. Mobile checks use a 393 × 851 touch-enabled Chrome viewport with Chrome's native desktop user agent. Real-device and screen-reader testing complement these automated checks. API checks run once under the desktop project.

## Run locally

Install Node.js and Google Chrome, then run:

```sh
npm ci
npm run test:api
npm run test:a11y
npm run test:artwork
```

Use `npm run test:desktop` or `npm run test:mobile` for each project, and `npm test` for all selected tests. View results with `npm run test:report`.

The suite defaults to the public live site. Set `BASE_URL` to a compatible staging installation to change the target. The checks perform read-only API requests and browser interactions. Requests use two workers by default.

On Windows systems with a managed certificate chain, Node may need the system trust store. In PowerShell, set `$env:NODE_USE_SYSTEM_CA='1'` before running API checks if certificate-chain errors occur.

## Recorded results

The API checks passed 5/5 on 4 December 2026. Both desktop/mobile review-search keyboard checks passed. The eight full-page accessibility scans reported colour-theme button target-size issues, with additional artwork label mismatches on the Artwork page.

The artwork label fix was subsequently deployed to WordPress. All four focused live desktop/mobile regression checks passed. The colour-button sizing issue remains open. Full-page scans retain these findings as failures. Results are a dated record and may change as the live site evolves.

See [the artwork accessibility case study](case-studies/artwork-accessibility.md) for reproduction, analysis, changes and validation. Axe scan attachments include affected selectors and incomplete checks that need manual review. Screenshots and traces are generated locally on failure.
