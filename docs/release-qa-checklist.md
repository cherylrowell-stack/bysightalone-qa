# Release QA record

Use a small branch and PR for each focused change. Keep the evidence specific enough that another person can reproduce it.

1. Record the request, affected pages, expected behaviour and regression risks. For a defect, include reproduction steps, actual/expected results, browser/device and impact.
2. Link the test cases to those acceptance criteria. Identify which checks need automation, visual review or a physical device.
3. Run the candidate tests and review the preview. Record the tested commit, environment, commands and any failures/reruns. A new code change needs the affected checks repeated.
4. Add manual acceptance as a dated PR comment with the pages, browser versions, result and known issues. Keep the author's own review distinct from an independent review, and distinguish a resized desktop browser from a real phone.
5. Review the diff and CI outcome before merging. Record any checks that were not run and why. Do not turn an unverified manual task into a passing result.
6. Deploy the reviewed versioned package with a rollback path. Record source commit, package checksum, target and activation outcome. A GitHub merge alone does not establish that WordPress was updated.
7. Run read-only checks against the installed site and verify the public assets match the package. Investigate failures before treating the release as verified; keep transport/test-oracle failures separate from product defects.
8. Publish a concise dated result and case study. Preserve the original acceptance comment with attribution, link the PRs and CI evidence, and retain open gaps. Reports, traces and failure screenshots belong in CI artifacts; keep credentials and raw environment configuration out of Git.

The [Moonlit case study](../case-studies/moonlit-release.md) demonstrates this record. Its manual browser coverage is Cheryl's reported review; the automated results identify their own actual runtime and scope.
