# Release identity verifier (phase 1)

The manifest contract is schemaVersion 1, releaseId, origin, sourceCommit (40 lowercase hex), packageSha256 (64 lowercase hex), and assets (1–20 unique root-relative CSS/JS paths with SHA-256 hashes). Generate expected hashes from the reviewed package, not from the deployed response. Store the reviewed manifest with release evidence.

Run `npm run test:release-identity`. The tests use in-memory fixture bytes and no network. The verifier requires an injected asset reader; it does not provide a production HTTP client or activate any live workflow. A future approved integration must use same-origin HTTPS, reject redirects, non-success responses, oversized responses and timeouts, and enforce explicit production authorisation before requesting assets. Record observed hashes before running installed-site tests. A mismatch or unavailable asset must block verification.

Matching selected public assets does not independently prove the PHP file, active plugin state, complete package or source commit. Package hash and source commit are reviewed manifest metadata. WordPress optimisation may combine served CSS; verify reviewed source-file bytes and separately check rendered behaviour. Historical Moonlit 0.1.1 evidence is in results/2026-12-16-moonlit-hotfix.json; do not treat it as the current deployed manifest.
