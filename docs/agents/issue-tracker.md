# Issue tracker: GitHub

Use `gh` for issues and specs in `A-NGJ/skills`.

## Conventions

- Create or publish an issue: `gh issue create --title "..." --body-file <file>`.
- Read or fetch an issue: `gh issue view <number> --json number,title,body,state,labels,assignees,comments,url`.
- List issues: `gh issue list --state open --json number,title,body,labels,comments`. Adjust `--state` and `--label` for the task.
- Comment: `gh issue comment <number> --body "..."`.
- Change labels: `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- Close: `gh issue close <number> --comment "..."`.

## Workflow state

- **State (labels):** `todo` (queued), `in-progress` (underway). On start, run `gh issue edit <number> --add-label in-progress --remove-label todo`. Restore previous state by swapping back. A closed issue is done; there is no `done` label.
- **Assignee:** Assign authenticated operator on start with `gh issue edit <number> --add-assignee @me` (unassign on revert with `--remove-assignee @me`).
- **Branch naming:** `<type>/<issue-id>-<slug>`, with type `feature`, `bugfix`, or `hotfix`.
- **Integration base:** `main`.
- **Create and link a branch:** Find the linked branch with `gh issue develop <number> --list`. If none exists, create and link it with `gh issue develop <number> --name <branch> --base main`.
- **Pull request:** `gh pr create --base main --head <branch> --title "..." --body-file <file>`.
- **Issue link:** Start the PR body with `Closes #<number>` above `## Summary` so merging into `main` links and closes the issue.
- **On pull request open:** `gh issue edit <number> --remove-label in-progress`.
