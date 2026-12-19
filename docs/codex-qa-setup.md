# Lightning: Codex + Playwright pilot

## Scope

This pilot is in the website QA repository. The principal regression suite and its existing CI workflows remain unchanged. The three agent files were generated using the lockfile's Playwright 1.63.0 and then adapted for CommonJS, isolated local candidate testing and independent defect investigation. The browser exploration server is pinned to @playwright/mcp 0.0.88. The Playwright Test MCP service is separate and is invoked by the native agents using the existing lockfile.

The project config defines separate desktop and mobile Chrome MCP sessions. No personal profile, credential or auth state is used. Allowed origins are loopback HTTP on ports 4173 and 8080. Origin restrictions do not constitute a security boundary and do not handle redirects; follow AGENTS.md and use only an isolated candidate with synthetic data. Never navigate outside the verified target, submit production data or follow unexpected external redirects. No paid staging required.

## Local setup (Windows PowerShell)

From a checkout of the qa/lightning-agent-playbook branch:

```powershell
npm ci
npx playwright install chromium
```

Google Chrome must be installed for the two exploration server configs (the agent-test configuration itself uses Playwright's bundled Chromium). Review .codex/config.toml and trust the project in your local Codex client. Start a fresh session in this repo; check the available MCP servers in Codex. Project config support: https://developers.openai.com/learn/docs-mcp and https://playwright.dev/mcp/clients/other-clients .

In terminal 1, start the synthetic fixture:

```powershell
node scripts/agent-fixture.cjs
```

In terminal 2, set the local target and run repeatability checks (leave terminal 1 running):

```powershell
$env:QA_AGENT_BASE_URL = 'http://127.0.0.1:4173'
$env:QA_AGENT_FIXTURE = '1'
npx playwright test --config=playwright.agent.config.js --repeat-each=3 --retries=0 --workers=1
Remove-Item Env:QA_AGENT_FIXTURE
```

This selects 2 tests across 2 emulated projects, repeated 3 times = 12 executions, validating connectivity and one synthetic interaction only. It is not website regression coverage. Start Codex from the terminal with QA_AGENT_BASE_URL still set, or set the equivalent environment in the Codex client; agent-specific MCP startup needs this value. Stop the fixture when done. Do not set QA_AGENT_FIXTURE for actual candidate testing.

## Candidate workflow

1. Serve the locally built candidate or an isolated WordPress instance on an allowed port. Confirm URL and source commit, and set QA_AGENT_BASE_URL to the actual local target. No production URL fallback: the pilot config rejects a missing/non-local target.
2. Ask the planner to inspect the ticket or requirements and local candidate, with agent-tests/seed.spec.js and agent-desktop; add mobile charter where relevant. Save the plan and review expected behaviour.
3. Ask the generator to write JavaScript test drafts in agent-tests/ (not specs/). Review assertions, target, test data, and external requests; execute the focused spec across desktop/mobile, and repeat with retries disabled.
4. If a failure occurs, ask the healer to investigate. Leave product failures failing and report them. Do not permit auto-skip, weakened assertions, or product changes for green results.
5. After review, promote reusable regressions into the existing specs/ suite and apply the relevant release tags. Keep fixture-only evidence separate. A real staging target, authenticated CMS checks, and CI configuration changes require later approval.

Example prompt:
"Lightning, plan an exploratory charter for the requested BSAQA ticket; read its acceptance criteria and changed files, verify the local candidate URL and SHA, identify what existing tests already cover, and propose new cases. Use the planner, then ask me to review the plan before generating tests. Don't create Jira issues or change product code."

## Agent definitions and maintenance

Original initialisation command: npx playwright init-agents --loop=codex . Do not blindly re-run it in this repository: it regenerates definitions and a TypeScript seed, potentially overwriting local-only and no-auto-heal guardrails. Run in a disposable checkout, review differences, preserve JavaScript and independent QA controls. Official docs: https://playwright.dev/docs/test-agents .

## Setup verification — 19 December 2026

- npm ci: passed; Playwright 1.63.0 confirmed.
- Official agent initialisation: passed; 3 definitions generated and adapted. All 4 TOML files parsed.
- Dedicated config test discovery: passed, 4 executions listed (2 tests x 2 projects). Missing URL and explicit production URL rejected with exit 1.
- Desktop and mobile browser MCP stdio handshakes succeeded (25 tools each); native test MCP handshake succeeded (89 tools, including planner/generator/runner).
- Synthetic browser execution: blocked. Attempted 12 executions with the system Chromium path; all failed before page navigation because /usr/lib/chromium/chromium was missing. Browser install from Playwright CDN returned HTTP 403. Desktop MCP navigation similarly blocked. No successful browser automation claimed. Retest on a machine with working Chromium/Chrome, then test actual agent invocation in Codex.
- Nothing was run on the production website. Existing CI workflows, dependency lockfile and main branch remain unchanged.

## WordPress local baseline (added 19 December 2026)
The local WordPress Playground sandbox is now available: see [WordPress local setup](wordpress-local.md). Start with `npm run wp:local`, then `npm run test:wp-local`. Set `QA_AGENT_BASE_URL` to `http://127.0.0.1:8080` only after fixture readiness and successful identity checks. Do not set QA_AGENT_FIXTURE (static fixture only). Core API and role tests are verified; UI and native Codex agent browser execution still require working Chromium.

## Jira-driven intake (added 19 December 2026)
See [Jira QA workflow](jira-qa-workflow.md). The existing ChatGPT Atlassian connection has been read-tested against BSAQA; the optional local Codex read-only MCP transport requires separate OAuth and remains disabled by default until authorised. Private normalized intakes can be checked with npm run --silent qa:jira:intake; validator readiness is not proof of actual candidate or approval. No ticket data or credentials belong in the repository.
