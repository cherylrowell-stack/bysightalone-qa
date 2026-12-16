# Moonlit 0.1.1 installed verification — 16 December 2026

**Focused CI result: 30 passed, 0 failed, 0 skipped, 0 flaky, with no retries, in 51.2 seconds.** These are ten cases on three projects against the installed public site. [Machine-readable evidence](2026-12-16-moonlit-hotfix.json) was extracted from the workflow artifact using selected fields; raw runtime configuration and image data were not committed.

| Item | Recorded value |
| --- | --- |
| Focused workflow | [49755342350](https://github.com/cherylrowell-stack/bysightalone-qa/actions/runs/49755342350) |
| Tested portfolio commit | `663f0818fa53e2d01425a7099f5190b2cafcd6a3` |
| Runtime | Ubuntu runner, Node 24, Playwright 1.63.0 |
| Browsers | Google Chrome 159.0.8154.107, Firefox 155.0 |
| Mobile scope | Chromium touch emulation at 393×851; extra 320px layouts. Narrow Firefox is the desktop engine. |
| Installed source | `f868bd3088c7b08b9cf6797d4e44cec5b30db79c`, merged as `3c54729fa9afe327c63e50cb257a8e96d89364f3` in source PR #6 |
| Package SHA-256 | `dced2e553a57e92d7a146ac0fececbcbe2c46a30cdde1442e71177bb8d856ef5` |

The package was installed as 0.1.1, the normal cache purged, and its three public CSS/JavaScript files matched the reviewed package byte for byte. The suite reads the installed site without injecting candidate application code. It covers the earlier hero/CTA/Studio/atlas journeys and the new review-filtering consumer case. Mobile hero/map screenshots from the CI artifact were inspected.

## Failure analysis and correction

The earlier [broader workflow](https://github.com/cherylrowell-stack/bysightalone-qa/actions/runs/49644215480) recorded **107 passed, six failed and 21 intentional skips**, with retries enabled by that workflow. Its failures were investigated instead of treating the previous focused pass as sufficient.

| Finding | Classification | Action |
| --- | --- | --- |
| Load more reviews stayed visible after a Halo search showed the complete two-result set | Product regression; two desktop/mobile Writing failures | [Issue #2](https://github.com/cherylrowell-stack/bysightalone-qa/issues/2); preserve hidden CTA states in 0.1.1 and add a dedicated focused flow |
| Gallery test expected the first item to be Xenomorph after Lightning was restored | Test fixture assumption; four browser/project failures | Check every caption/name pair and retain an explicit Xenomorph destination check without depending on order |
| Local browser launcher referenced a missing executable after the workspace restarted; browser download was blocked | Environment/setup failure, before product assertions | Use GitHub-hosted browser execution for this installed verification; retain the limitation in the JSON record |

Before installation, the source candidate passed the new review case on desktop/mobile Chromium, the existing Writing archive case with composed candidate CSS, the PHP renderer checks, and both source review workflows. Those candidate checks are separate from this fresh installed run.

The earlier [15 December 27-check result](2026-12-15-moonlit.md) remains valid for its narrower original selection. Its specification is linked at the recorded historical commit. These phases overlap journeys and are not added as unique test coverage.

## Broader coverage and acceptance

The broader smoke/regression [run for this tested commit](https://github.com/cherylrowell-stack/bysightalone-qa/actions/runs/49755342256) passed **113 checks, with 21 intentional skips and no failures or flaky results**, reported in 3.0 minutes. The skips retain the mobile API and older component browser-scope policies; full-page accessibility is outside this selection. This result is separate from the 30 focused executions above. Subsequent evidence-only commits run the checks again; the final status and merge record are available in [QA PR #1](https://github.com/cherylrowell-stack/bysightalone-qa/pull/1).

[Cheryl's manual comment](https://github.com/cherylrowell-stack/bysightalone-qa/pull/1#issuecomment-7749245925) is preserved verbatim and applies to the original site candidate. The hotfix's automated work was completed with Codex assistance; no new manual hotfix acceptance or independent code review is implied. Physical devices, installed Safari, full accessibility, screen readers and text zoom remain outside this focused verification. See [the case study](../case-studies/moonlit-release.md) and [release checklist](../docs/release-qa-checklist.md).
