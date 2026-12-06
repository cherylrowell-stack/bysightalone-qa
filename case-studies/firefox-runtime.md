# Firefox automation crash investigation

The first cross-browser CI run recorded 86 passed, three Firefox failures and five intentional API skips. All three failures were page-process crashes during page-side reads or axe analysis, not failed content assertions. Chrome and WebKit passed.

Upstream Playwright issue https://github.com/microsoft/playwright/issues/44135 documents an ARIA reflection crash in Firefox build 1572, also bundled with the installed Playwright 1.65.2. The issue identifies 1.63.0 as last good and reports fixed development builds. The npm stable tag still resolved to 1.65.2 during this investigation.

The compatibility fix pins @playwright/test exactly to stable 1.63.0 and regenerates the lockfile. CI installs the matching browsers from that package. All locators, accessibility scans and assertions remain enabled; retries are unchanged. This is a temporary test-runtime compatibility pin, not a site patch. Revisit once a stable release includes the upstream fix, and verify the full cross-browser suite before upgrading.

No WordPress code or media is changed: the evidence currently points to browser automation tooling. The cross-browser CI run is the acceptance check; do not infer that real Firefox users have the same crash from these automation results alone.

## Acceptance result — 6 December 2026

The full automatic cross-browser selection passed with the stable runtime pin: **89 passed, 0 failed, 5 intentional API skips**, 2.5 minutes. No flaky tests were reported. The three Firefox crash cases now passed with the same assertions enabled. Chrome and WebKit also passed.

Run and downloadable evidence: https://github.com/cherylrowell-stack/bysightalone-qa/actions/runs/47663750901. This validates the compatibility fix for this suite, not a blanket claim about all Firefox behaviour. No production WordPress change was required or made.
