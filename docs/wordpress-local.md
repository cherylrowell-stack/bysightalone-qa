# Lightning — disposable WordPress testing environment

## Scope

This is a genuine WordPress Playground instance running PHP 8.3 and WordPress
6.9 (pinned baseline, not a claim about the live site's versions), using
Playground's SQLite integration. It contains synthetic data only. It is NOT a
clone of bysightalone.blog, a paid staging service, or an always-running
hosted environment. Real theme/plugin parity, production data, visual
rendering and release sign-off remain separate. No live database or credentials
are needed.

The launch command pins the Playground CLI to 3.1.71. Its first execution
needs npm and WordPress/PHP downloads; transitive dependencies are not locked
in this repo. See official documentation:
https://wordpress.github.io/wordpress-playground/developers/local-development/wp-playground-cli/

## Start on your Windows PC (PowerShell)

Check out the qa/lightning-agent-playbook branch of bysightalone-qa. With Node
and npm installed, open two terminals in the repository.

Terminal 1:

```powershell
npm ci
npm run wp:local
```

Wait for the Playground Ready message. Open http://127.0.0.1:8080/ to see the
local site. The admin/login page is http://127.0.0.1:8080/wp-login.php .
Generated local-only credentials for the administrator, editor and subscriber
are in playwright/.auth/wordpress-local-session/accounts.json while the
server runs. This directory has been excluded by .gitignore; never copy or
attach it to a ticket, report, chat or GitHub artifact.

Terminal 2:

```powershell
npm run test:wp-local
```

This runs real WordPress HTTP/API and permission tests with Playwright Test
(no browser installation required). The setup phase waits for the expected
fixture identity; it aborts on an unexpected target, missing protections, or
a readiness timeout. To repeat without retries:

```powershell
npm run test:wp-local -- --repeat-each=2 --retries=0
```

Review the local report with:
```powershell
npx playwright show-report playwright-report/wordpress-local
```

For Codex, set the verified local target in the terminal launching Codex:
```powershell
$env:QA_AGENT_BASE_URL = 'http://127.0.0.1:8080'
```

Review the local fixture checks first; supply the target, fixture commit and
charter to Lightning. Use the agent config and agent-tests/seed.spec.js only
once working Chromium is installed. Never set QA_AGENT_FIXTURE for WordPress
(the flag refers to the separate synthetic static fixture on port 4173).

## Included test data and checks

| ID | Verification |
| --- | --- |
| WP-LOCAL-01 | Public published posts, including Unicode title |
| WP-LOCAL-02 | Draft and private posts excluded from anonymous REST queries |
| WP-LOCAL-03 | Published page exposed; unknown REST route returns 404 |
| WP-LOCAL-04 | Editor login, permitted post list, blocked user management |
| WP-LOCAL-05 | Subscriber login, permitted profile, blocked post creation page |
| WP-LOCAL-06 | Administrator login and access to user management |

Every check first verifies the local marker and mail/HTTP guard flags. Roles
use independent request contexts. This coverage tests WordPress core behaviour,
not custom site plugins or visual browser journeys. The local admin can be used
for future disposable plugin candidate validation after reviewing the candidate.

## Safety and reset

- The pinned CLI listens by port by default. The Node preload restricts TCP
  listeners to 127.0.0.1. Do not bypass the launcher, expose the port, share it
  via a tunnel, use real credentials, or import the production database.
- The launcher refuses to overwrite an existing session directory; it creates
  fresh random passwords (including a replacement for the initial admin),
  no auto-login, and removes its local credential directory after a normal
  subprocess exit. Keep the machine's filesystem access restricted; POSIX
  file modes are not Windows ACLs.
- A local must-use plugin suppresses wp_mail, and the config disables WP HTTP
  external requests, cron and automatic updates. This is a workflow guard,
  not an OS-level egress sandbox; do not install untrusted plugins or run
  real integrations. The tests check configuration/filter behaviour rather
  than attempting to send an email. First-run package/platform downloads are
  separate from WordPress requests.
- Press Ctrl+C in terminal 1 to stop the entire foreground process group.
  A new start creates fresh content and credentials; no site mounts or live
  site access. If the previous run was forcibly killed, confirm the server
  is fully stopped before removing only the ignored
  playwright/.auth/wordpress-local-session directory and starting again.
- No CI workflow or production permissions are changed. Keep local reports
  private; do not upload raw authentication-related evidence.

## Next validation

Run UI/browser tests with actual Chrome/Chromium; check WordPress login and
editor workflows in both desktop/mobile contexts, then load a reviewed local
candidate plugin. Compare only against the matching candidate build and
avoid claiming parity with the production theme.


## Verification — 19 December 2026

- Actual WordPress 6.9/PHP 8.3 CLI boot succeeded; verified IPv4 loopback listener (127.0.0.1:8080).
- First API suite: 5 passed. A fresh boot repeated the original five checks twice: 9 passed, 1 failed in the identity precondition (HTTP 302 during startup before the fixture endpoint was ready); no failed assertion was weakened or skipped.
- Added bounded fixture readiness setup, rotated initial administrator password, added positive role-access checks and the administrator case. Final fresh-boot run: readiness observed HTTP 302 then 200; **12 passed** (six cases repeated twice, retries 0, 37.4 seconds), credential cleanup passed after controlled shutdown.
- The server has been stopped after verification. A forced shutdown of the earlier test session left temporary credentials in the ignored directory, which were removed after the process ended. The final controlled shutdown cleaned automatically. Playground warns that the two-worker setting is below its recommended six-worker threshold; this serial API suite passed, and load/concurrency testing is not covered.
- Browser tests and actual custom theme/plugin behaviour remain unverified. No production data or account access, deployment, Jira changes or CI changes.
