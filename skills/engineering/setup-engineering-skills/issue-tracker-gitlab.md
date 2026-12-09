# Issue tracker: GitLab

Issues and specs for this repo live as GitLab issues. Use the [`glab`](https://gitlab.com/gitlab-org/cli) CLI for all operations.

## Conventions

- **Create an issue**: `glab issue create --title "..." --description "..."`. Use a heredoc for multi-line descriptions. Pass `--description -` to open an editor.
- **Read an issue**: `glab issue view <number> --comments`. Use `-F json` for machine-readable output.
- **List issues**: `glab issue list -F json` with appropriate `--label` filters.
- **Comment on an issue**: `glab issue note <number> --message "..."`. GitLab calls comments "notes".
- **Apply / remove labels**: `glab issue update <number> --label "..."` / `--unlabel "..."`. Multiple labels can be comma-separated or by repeating the flag.
- **Close**: `glab issue close <number>`. `glab issue close` does not accept a closing comment, so post the explanation first with `glab issue note <number> --message "..."`, then close.
- **Merge requests**: GitLab calls PRs "merge requests". Use `glab mr create`, `glab mr view`, `glab mr note`, etc., the same shape as `gh pr ...` with `mr` in place of `pr` and `note`/`--message` in place of `comment`/`--body`.

Infer the repo from `git remote -v`; `glab` does this automatically when run inside a clone.

## Workflow state

_(Used by `/orchestrating`. Keep one of the two state options and delete the other.)_

- **State (board):** issue board `<name>`; queued = `<label>`, in progress = `<label>`, on merge request open = `<label>` (or `leave` if unchanged). Move cards with `glab issue update <number> --label "<next>" --unlabel "<prev>"`.
- **State (labels):** `todo`, `in-progress`. On start: `glab issue update <number> --label in-progress --unlabel todo`. Restore previous state by swapping back. A closed issue is done; there is no `done` label.
- **Assignee:** Assign authenticated operator on start with `glab issue update <number> --assignee <username>` (unassign on revert with `--unassign` or `--assignee -<username>`). Replace with `none` to opt out of assignee management.
- **Branch naming:** `<type>/<issue-id>-<slug>`, type `feature` | `bugfix` | `hotfix`.
- **Integration base:** `<integration-branch>` (the branch issue changes merge into).
- **Create and link a branch:** create it from the integration base and push it; the merge request's **Issue link** links it to the issue.
- **Merge request:** `glab mr create --source-branch <branch> --target-branch <integration-branch> --description "..."`.
- **Issue link:** Start the MR description with `Closes #<number>` above `## Summary`.
- **On merge request open:** board, move to `<label>` (or leave the card if no MR-open column is used); labels, `glab issue update <number> --unlabel in-progress`.

## When a skill says "publish to the issue tracker"

Create a GitLab issue.

## When a skill says "fetch the relevant ticket"

Run `glab issue view <number> --comments`.
</content>
