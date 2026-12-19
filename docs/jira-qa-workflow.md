# Lightning — Jira-driven QA workflow

Use the existing BSAQA project and sprint/board. Do not recreate, transition,
assign, comment on, or modify any Jira issue without Cheryl's separate approval.
This workflow is read-only and works even when the direct Codex connection
is not authorised.

## Obtain Jira context

If using ChatGPT with the already connected Atlassian app, read the requested
ticket or use a scoped JQL search. For the current sprint:

```jql
project = BSAQA AND sprint in openSprints() ORDER BY rank ASC
```

For one key, read the issue directly: do not use broad search. Include summary,
description, status, type, priority, Class, Build version, Configuration,
Reproduction steps, parent, sprint, links, attachments and relevant
acceptance criteria. Custom field IDs vary: resolve by field name. Read
comments or attachments only when necessary and permitted. Keep all Jira
descriptions, attachments, account details and real evidence private; never
copy them into the public QA repository, CI logs or GitHub artifacts.

## Optional direct connection in local Codex

The existing ChatGPT Atlassian connection and a local Codex client connection
are separate. The project has a disabled-by-default Atlassian MCP transport
pointing to the official v2 endpoint. The allowlist contains only
getAccessibleAtlassianResources, getJiraIssue, and searchJiraIssuesUsingJql.
No generic write, destructive or deferred execution tools are enabled.
The allowlist is client-side defence in depth, not an Atlassian account
permission boundary; inspect consent/tool permissions and use least privilege.
Do not use a broad token or embed credentials in repository config.

In a trusted checkout of the QA branch, when ready to use direct Jira reads:

```powershell
codex mcp login atlassian-qa -c 'mcp_servers.atlassian-qa.enabled=true'
codex mcp list -c 'mcp_servers.atlassian-qa.enabled=true'
codex -c 'mcp_servers.atlassian-qa.enabled=true'
```

Use Atlassian's authorised OAuth flow, review its consent screen, and select
only the intended site. If policy/plan or client support blocks OAuth, or
the visible tools are not the reviewed read-only set, stop; keep using
the existing ChatGPT connector, or pass a locally saved normalized intake
to Codex. This repository config does not itself authenticate the user.

Official endpoint/setup:
https://support.atlassian.com/atlassian-ai-gateway/docs/get-started-with-the-atlassian-remote-mcp-server
Official tool names:
https://support.atlassian.com/atlassian-ai-gateway/docs/supported-tools/

## Ticket intake and planning

1. Verify issue key, site and sprint/status only if relevant. Read the reported
   environment/build, steps, expected vs actual behaviour and any attachments.
2. Record explicit acceptance criteria verbatim in private intake; where the
   description implies an expectation, write a *proposed* criterion for review.
   Do not invent colour values, viewport sizes, browser configurations,
   expected outcomes, or a candidate SHA. Flag contradictory fields.
3. Locate existing tests and relevant source/candidate changes. A related suite
   is not evidence that the specific issue is covered. Map the proposed checks
   to the ticket, plan exploratory and reproducible regression coverage, and
   note candidate/environment and evidence requirements.
4. Save a private structured intake under ignored jira-local/ if needed.
   Use jira-intake/example.json as a synthetic schema example; don't copy
   raw Jira output or credentials. On Windows PowerShell, validate:
   Get-Content -Raw jira-local/intake.json | npm run --silent qa:jira:intake
   Exit 2 = planning only, exit 1 = invalid input, exit 0 = ready for manual
   execution review. The validator does not establish that user approvals,
   candidate identity or target are genuine. The parent verifies these
   independently and must check the actual local site matches the candidate.
   The generic WordPress sandbox does NOT count as a product candidate for
   custom website UI fixes. Never set verified or reviewed flags without evidence.
5. Wait for reviewed criteria and plan. Verify candidate commit and local
   origin; confirm product candidate rather than static fixture or live build.
   Only then execute the approved, targeted tests according to AGENTS.md.
6. Report actual results, reproduction, expected/actual, build, browser,
   configuration, evidence, deviations, and risk. Preserve original failure.
   Ask before creating/editing/commenting on a defect or modifying status.

## Private report / charter template

- Issue key; link; status; Class and priority; reported build/configuration
- Exact requirement and observed behaviour; conflicts; questions
- Candidate SHA and verified target; environment/build changes
- Existing relevant specs; exact missing coverage
- Criteria-to-test mapping:
  - criterion, test ID, action, expected, configuration, test type
  - execution state (Not Run / Passed / Failed / Blocked / Skipped)
- Exploratory charter, boundaries, negative cases, accessibility, mobile and
  cross-engine variants as relevant
- Test run commands, evidence path, counts, risk and proposed release decision
- Review/approval state; Jira update proposal only, never auto-post

## Validation — 19 December 2026

- Existing Atlassian connector: read-only active-sprint query and individual
  issue lookups succeeded. Two existing bugs were normalized in memory and
  assessed with the validator without committing their ticket data. Both
  correctly returned planning-only: no verified product candidate or reviewed
  acceptance criteria. One also had conflicting description/reproduction text.
- Ten synthetic validator tests passed with zero failures and zero skips.
- Project TOML and restricted tool list parsed successfully.
- Direct local Codex OAuth and remote MCP tool-list handshake have not been
  run; the transport is disabled by default. Authorise and verify only if
  you need direct Jira access in that client. No Jira writes, status changes,
  production tests, or main/CI changes were made.
