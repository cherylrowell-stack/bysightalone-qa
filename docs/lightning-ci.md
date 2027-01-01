# Lightning CI: fixture vs product vs installed release

The QA repo tests the test harness, not a product candidate, on every PR to main and on pushes to main or the Lightning branch. The source repo (bysightalone) already has Latest Article and Writing candidate workflows; those run change-specific checks using candidate response substitution, offline previews and (Latest Article) a PHP harness. They do not establish coverage for unrelated changes.

| Run | Trigger | Scope |
| --- | --- | --- |
| Environment configuration | QA PR/push | Six isolated Node regression checks; no browser or website requests |
| Jira intake | QA PR/push | 10 synthetic unit checks |
| Harness smoke, accessibility, keyboard, missing-route recovery, visual oracle mutation checks, network fault injection | QA PR/push | 13 synthetic cases across desktop Chromium/Firefox/WebKit and mobile Chromium/WebKit, repeated 3 times (195 executions), one worker, no retry |
| Product candidate | Source PR | Existing change-specific workflows; other fixes require a reviewed candidate harness and ticket mapping |
| Installed smoke/API/regression | Manual workflow dispatch | Read-only live site, operator-provided deployed build; existing tag subset only |
| Moonlit release | Manual workflow dispatch | Existing installed feature suite |
| Performance | Manual workflow dispatch | Existing repeat measurements, no load test |
| Product accessibility, full regression, visual, exploratory | Reviewed local candidate or approved environment | Select existing suites and approved case/baseline; not run against synthetic fixture as product tests |

No new secrets, deployment, schedules, paid staging or Jira writes. Installed-site workflows on main are manual-only. Check branch protection/required check names before merging. Manual dispatch of a new workflow may require it to exist on the default branch. Use the workflow run SHA to identify harness code and the independently verified candidate or deployed build for product evidence. A user-entered version is a label, not independent verification of deployed assets.

## Local synthetic checks

```sh
npm ci
npm run test:jira-intake
npm run test:environment
npx playwright install --with-deps chromium firefox webkit
npm run test:ci-fixture
node scripts/verify-ci-fixture.cjs
```

The fixture config uses a fixed loopback address; it starts and stops its own server, rejects a preexisting server, selects only the reviewed fixture specs and disallows retries. The test routes block non-fixture origins. If case count changes intentionally, review and update the count verifier in the same PR. The HTML, JSON, JUnit, screenshots and failure traces are synthetic. Browser emulation is not a physical device. Never upload private Jira payloads or auth folders.

The main product configuration and its inherited focused configurations require an explicit BASE_URL. This prevents a silent live fallback, but does not yet enforce production authorisation or network isolation. Inspect hardcoded interactions before local execution. Product candidates must have verified SHA, reachable isolated target and reviewed cases. No generic candidate PR gate is claimed until those exist.

References: https://playwright.dev/docs/ci and https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions.
