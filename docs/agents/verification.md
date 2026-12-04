# Verification

## Targeted

Check changed instructions against the issue's acceptance criteria, including any affected playbooks and references. Verify links introduced or changed by the diff. When behavior depends on a harness, smoke-test the affected path in that harness and report any check you could not run.

## Full suite

There is no automated test suite or CI check. For final review, apply the targeted checks to the entire candidate diff.

## Static checks

Run `git diff --check` for unstaged changes and `git diff --cached --check` for staged changes. For the committed PR diff, run `git diff --check origin/main...HEAD` against the current integration base.
