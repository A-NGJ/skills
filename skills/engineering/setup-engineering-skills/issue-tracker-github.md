# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

_(GitHub Enterprise Server only: prefix every `gh` command with `GH_HOST=<host>`, e.g. `GH_HOST=example.ghe.com gh issue list`. `gh` doesn't reliably resolve a self-hosted host from the git remote the way it does for `github.com`.)_

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

Infer the repo from `git remote -v`; `gh` does this automatically when run inside a clone.

## Workflow state

_(Used by `/orchestrating`. Keep one of the two state options and delete the other.)_

- **State (board):** GitHub Project `#<project-number>` (`--owner <owner>`, `<project-id>`); field `<Status>` (`<field-id>`), queued = `<Todo>` (`<todo-option-id>`), in progress = `<In Progress>` (`<in-progress-option-id>`), on pull request open = `<In Review>` (`<in-review-option-id>`, or `leave` if unchanged). If the issue is not yet on the board, add it with `gh project item-add <project-number> --owner <owner> --url <issue-url>`, then update the status with `gh project item-edit <project-number> --owner <owner> --url <issue-url> --field "<Status>" --value "<option>"` (or with node IDs `--project-id`, `--id`, `--field-id`, `--single-select-option-id` on older `gh`). Done is the board's automation on issue close.
- **State (labels):** `todo`, `in-progress`. On start: `gh issue edit <number> --add-label in-progress --remove-label todo`. Restore previous state by swapping back. A closed issue is done; there is no `done` label.
- **Assignee:** Assign authenticated operator on start with `gh issue edit <number> --add-assignee @me` (unassign on revert with `--remove-assignee @me`). Replace with `none` to opt out of assignee management.
- **Branch naming:** `<type>/<issue-id>-<slug>`, type `feature` | `bugfix` | `hotfix`.
- **Integration base:** `<integration-branch>` (the branch issue changes merge into).
- **Create and link a branch:** `gh issue develop <number> --name <branch> --base <integration-branch>`. Find a linked branch with `gh issue develop <number> --list`.
- **Pull request:** `gh pr create --base <integration-branch> --head <branch> --title "..." --body-file <file>`.
- **Issue link:** Start the PR body with `Closes #<number>` above `## Summary`. GitHub auto-links and auto-closes via `Closes #<number>` only for merges into the repository default branch; for non-default bases, rely on the linked branch (`gh issue develop`) or link manually and close after merge.
- **On pull request open:** board, move to `<In Review>` (or leave the card if no PR-open column is used); labels, `gh issue edit <number> --remove-label in-progress`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`.
</content>
