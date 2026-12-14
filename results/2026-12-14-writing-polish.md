# Writing release verification — 14 December 2026

The new public portfolio spec ran against the installed **Writing Polish 0.1.0** update on [bysightalone.blog](https://bysightalone.blog/writing/).

| Run | Desktop | Mobile emulation | Result |
| --- | --- | --- | --- |
| Fresh public portfolio suite | 3 passed | 3 passed | **6/6 passed**, 90.4 seconds |
| Earlier production deployment verification | 3 passed | 3 passed | 6/6 passed, 107.1 seconds |

These are two independent runs of three related cases, not twelve different test cases. The public version adds an explicit requirement that tags exist on Home, Writing and the selected article, and adapts configuration/reporting to this portfolio. The earlier deployment record is imported as historical release evidence; the fresh public run is the result of the files committed here.

There were **no failures, retries or skips** in the six-execution public component run. A separate engine-scope check intentionally skipped all six Firefox/WebKit executions; those skips do not demonstrate compatibility. CI discovery listed **134 selected tests in nine files**, including the new cases; discovery is not an execution result.

## Coverage and method

The three cases cover carousel/title/arrow geometry, rounded cards and consistent CTA styling; image-only archive highlighting, review hero/frame/paragraph/CTA spacing, blue surfaces, vertically centred left-aligned review content, search/platform filtering and load-more behaviour; and shared A/B/X/Y controls, tags, horizontal overflow, blue/red/green transitions and reduced-motion image styling.

Main pages checked: Home, Writing, Art, Apps & Tools, About and Retro, plus Pain of the Sun. The tag assertions require real tags on the three views where they are expected. Screenshots are attached to the local HTML report, with actual scrolling used to avoid the sticky header covering the component. There are no approved screenshot-baseline comparisons.

The suite reads the installed production addon without injecting replacement HTML, CSS or application JavaScript. Search, selection, scrolling and navigation affect browser state only. No content is published, no settings are changed and no messages/forms are submitted to WordPress.

Runtime: locked **Playwright 1.63.0**, **Chromium 158.0.8127.0** on Linux, with an explicit executable override. Desktop: 1440 × 900. Mobile: 393 × 851, touch enabled, DPR 2.75, browser-native desktop user agent. This executor relayed unchanged resources through its trusted outbound proxy; TLS verification remained enabled.

## Release provenance

The source review workflow passed before owner approval and deployment on 14 December. Writing Polish 0.1.0 was installed/activated, and the site cache was purged. Public CSS and JavaScript matched the reviewed candidate. Their SHA-256 values are retained in [the machine-readable summary](2026-12-14-writing-polish.json), alongside both run summaries and the public spec/config hashes. No formal GitHub Release/tag is claimed.

## Run the checks

```sh
npm ci
npm run test:writingpolish
```

The `@writingpolish` cases are included in the existing push/PR CI selection. Firefox/WebKit explicitly skip this component until separately validated. The focused HTML report is at `playwright-report/writing-polish`; reports and screenshots/traces remain outside committed source.

The broader portfolio selection was not rerun locally for this addition. GitHub Actions results are separate. Physical phones, Safari/Firefox/WebKit compatibility for this component, keyboard/screen-reader sessions, text zoom, palette persistence and a full motion/accessibility audit remain outside the recorded run.
