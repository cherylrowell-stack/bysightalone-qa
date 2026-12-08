# Side quest release verification — 8 December 2026

The public portfolio suite ran against the installed **0.1.1** addon on https://bysightalone.blog/:

| Run | Desktop | Mobile emulation | Result |
| --- | --- | --- | --- |
| Full component suite | 5 passed | 5 passed | 10/10 passed, 2.1 minutes |
| Stronger delayed-image assertion | 1 passed | 1 passed | 2/2 passed, 36.2 seconds |

There were no failures, skips or retries in these selected runs. The second run followed a test-only change: the delayed-image check now waits for the older fixture to finish loading and for rendering to settle before asserting the final ratio. The other cases were unchanged. There was no final full ten-execution run after that assertion was strengthened; the current cases were verified across the two recorded runs.

## Coverage and evidence

The five cases cover actual artwork/control enlargement, the blue frame and screen bounds, original-image proportions through reveal/shuffle, move counting, mouse/touch tile activation, desktop hover effects, help, close/focus/Escape, navigation back home, short viewports and delayed-image completion.

The fitting fixtures are explicitly checked as portrait **Dragon Study (843 × 1210)** and landscape **Geometric Crest (849 × 600)**. The earlier source-suite pair contained two landscapes; the portfolio corrects that selection and asserts orientation before measuring the board.

The addon was verified after WordPress installation/activation and a page-cache purge. The deployed CSS and JavaScript matched the merged source after line-ending normalisation. The portfolio tests do not inject replacement application code. Controlled image fixtures and artwork selection affect browser state only; the tests do not publish content or send form submissions.

Runtime: locked **Playwright 1.63.0**, headless **Chromium 158.0.8127.0** on Linux, using an explicit executable override. Desktop viewport: 1440 × 900. Mobile viewport: 393 × 851, 2.75 device scale factor, with touch emulation. A navigation case also resizes to 844 × 390. This executor relayed unchanged resources through its verified outbound proxy; TLS verification remained enabled.

[Machine-readable summary](2026-12-08-side-quest.json) records the final spec hash, individual pass durations and runtime. The HTML report and screenshots/traces stay outside committed source. The broader existing portfolio suite was not rerun locally; these results do not assert that all other areas pass. GitHub Actions results are separate from these local runs.

```sh
npm ci
npm run test:sidequest
```

The `@sidequest` tag is included in the push/PR CI selection. This component currently executes on Chromium; Firefox/WebKit explicitly skip it pending validation. Physical devices, Safari, screen readers and complete keyboard tile movement remain outstanding.
