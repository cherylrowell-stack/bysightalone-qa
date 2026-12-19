# Lightning: web QA coverage review and run catalogue
Review date: 19 December 2026. Source review only; proposed runs are not execution results.

## Baseline
14 spec files in this QA repository: smoke, journeys, writing, artwork flows/links, Tonberry, accessibility, API, non-functional, network resilience, performance, Side Quest, Writing Polish, Moonlit. The website source repository has 9 root specs plus 9 change-specific Playwright specs and a PHP render harness; much of that overlaps the installed-release suite. Keep candidate and deployed evidence separate rather than copying redundant tests. The root config has desktop Chrome/Firefox/WebKit and mobile Chrome. Side Quest and Writing Polish explicitly skip non-Chromium; Moonlit skips WebKit; network resilience is Chromium-only. API runs once on desktop. The default CI tag filter omits accessibility, performance, non-functional and network/full coverage; Moonlit has its own workflow. CI's default BASE_URL resolves to the public website and doesn't establish PR candidate coverage. Staging is not confirmed.

## Runs to select today
First verify target, environment, build and test data. Set BASE_URL to a verified local or staging URL using the shell's environment syntax. Inspect tests for hard-coded production routes or relay behaviour before execution. Public read-only release checks require explicit approval; no destructive production runs. Offline preview commands in the source repo must follow that change's README.
| Run | When | Command / evidence |
|---|---|---|
| QW-01 candidate smoke | Each product PR | Source repo change-specific preview/render harness; verify PR SHA. Once candidate URL supports site routes: npm run test:smoke |
| QW-02 targeted regression | Every fix | npm run test:artwork / test:tonberry / test:sidequest / test:writingpolish / test:moonlit (select appropriate). |
| QW-03 first-party API contract | PR with CMS/API changes | npm run test:api; only safe public GET checks unless isolated test data is available. |
| QW-04 accessibility gate | UI PR | npm run test:a11y; supplement with manual keyboard, zoom, focus and screen reader. |
| QW-05 cross-engine matrix | Release candidate | npm run test:firefox and npm run test:webkit; document explicit skips. Chrome/mobile via test:desktop and test:mobile. |
| QW-06 resilience | Local candidate / weekly | npm test -- --grep @full --project=desktop-chrome; add no-JS and @nonfunctional via separate run. |
| QW-07 performance | Controlled baseline, manually approved | npm run test:performance -- --workers=1 --repeat-each=3 --retries=0. Report environment; not load testing. |
| QW-08 repeatability | New/changed deterministic tests | npm test -- specs/<file>.spec.js --project=desktop-chrome --repeat-each=3 --retries=0 --workers=1; repeat relevant mobile/cross-engine projects. |
| QW-09 installed release | After approved deployment | Read-only smoke and affected regression against installed build; distinguish from candidate proof. |

## Additional cases (planned; priority is provisional)
| ID | Priority | Scenario | Oracle / technique |
|---|---|---|---|
| QW-10 | P0 | Local candidate: latest published article vs draft/private post, missing featured image, long title and empty archive | Fixture matrix; only published content exposed; graceful fallback; no private content returned. |
| QW-11 | P1 | Mobile WebKit/iPhone emulation, 320px narrow width, landscape and 200% browser zoom; real iPhone separately | Atlas, menu, CTA, puzzle and article usable; no horizontal clipping; focus and touch target reachable. |
| QW-12 | P1 | Side Quest rapid shuffle/open/close/Escape, navigate away during image decode, seeded move sequences | One instance, no stale artwork; legal puzzle state and focus restoration; reproducible seed. Extend existing late-load and return-home checks. |
| QW-13 | P1 | Search inputs: whitespace, Unicode, punctuation, very long title, case, repeat clearing/filter change during slow response | Correct results from synthetic fixture, no duplicates or stale count, appropriate empty state. |
| QW-14 | P1 | Simulated first-party API 429/500/timeout, malformed JSON and third-party GitHub-feed outage | Site navigation still usable; fallback/retry works; no unhandled error; mock responses rather than flood server. |
| QW-15 | P1 | Visual regression in stable local fixtures: hero, atlas, article, CTA, palette combos; fixed fonts/data, animation disabled | Approved baseline per browser/viewport, review diffs rather than auto-accept snapshots. |
| QW-16 | P1 | Screen-reader landmark order, modal focus trap/return, reduced motion, contrast, keyboard-only journey | Manual assistive-tech exercise plus axe checks; automation is not whole WCAG compliance. |
| QW-17 | P1 | CMS editor/author workflow, draft preview, save/publish/revert on disposable data, permissions and session expiry | Blocked until isolated WordPress and QA role; expected author/editor differences and no outgoing emails. |
| QW-18 | P2 | Back/forward, reload, cache cold/warm, persisted palette/filter and multi-tab behaviour | Document expected persistence and exercise transitions. Do not assume persistence is intended. |
| QW-19 | P2 | Time-boxed 20-minute exploratory charter for new feature plus 10-minute retest | Explore unusual journeys, interruption, boundary data; record coverage, notes, screenshots and repeatable defects, not pass counts for unexecuted scripted cases. |
| QW-20 | P1 | CI test discovery and false-green checks | Verify every intended tag/project executes; report skip counts; explicit candidate URL/build; no accidental live fallback. |

## AI-assisted workflow
Playwright's planner, generator and healer are a useful starting point: https://playwright.dev/docs/test-agents . For Codex, inspect generated files on a separate branch after `npx playwright init-agents --loop=codex` (requires compatible installed package; do not run blindly). Keep the repository's existing JavaScript/specs layout. Planner drafts charters, generator writes test-only changes, healer proposes fixes only after classifying failure, reviewer checks assertions and evidence. MCP exploration setup: https://playwright.dev/docs/getting-started-mcp . Authentication: https://playwright.dev/docs/auth . Comparator ideas: Momentic (https://momentic.ai/) runs exploratory bug bashes and captures repro evidence; mabl (https://www.mabl.com/ai-test-automation) combines requirements, execution and diagnosis. No subscription is needed for this proposed workflow; no external service has been authorised to access this project.

## Implementation order
1. Merge reviewed playbook, verify Codex connector availability and choose offline/local target. No staging purchase needed to start.
2. Add explicit candidate-vs-live config guard and deterministic local fixture data. Connect source PR validation to candidate checks; avoid broad live-site PR runs.
3. Add QW-11, QW-14, QW-15 in small reviewed PRs; measure runtime; add appropriate a11y/non-functional CI gates. Extend other scenarios by risk.
4. Establish isolated WordPress (local or staging), least-privilege QA user, private ignored auth state (verify .gitignore), disabled email and cleanup before QW-17. Never store real credentials in the public repo.
5. Review exploratory and regression reports before filing Jira bugs.

## Network fault pilot
See [network-fault-runs.md](network-fault-runs.md) for six implemented synthetic response-failure cases, one planned third-party integration charter and explicit mapping to existing product NET-02 through NET-05. The fixture results are technique verification only.
