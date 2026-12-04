# Issue tracker: GitHub

Use `gh` for issues and specs in `A-NGJ/skills`.

## Conventions

- Create or publish an issue: `gh issue create --title "..." --body-file <file>`.
- Read or fetch an issue: `gh issue view <number> --json number,title,body,state,labels,comments,url`.
- List issues: `gh issue list --state open --json number,title,body,labels,comments`. Adjust `--state` and `--label` for the task.
- Comment: `gh issue comment <number> --body "..."`.
- Change labels: `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- Close: `gh issue close <number> --comment "..."`.

## Workflow state

- `todo` means queued; `in-progress` means implementation is underway. On start, run `gh issue edit <number> --add-label in-progress --remove-label todo`.
- When a PR opens, run `gh issue edit <number> --remove-label in-progress`. A closed issue is done; there is no `done` label.
- Name issue branches `<type>/<issue-id>-<slug>`, with type `feature`, `bugfix`, or `hotfix`. The integration base is `main`.
- Find the linked branch: `gh issue develop <number> --list`. If none exists, create and link it with `gh issue develop <number> --name <branch> --base main`.
- Open a ready PR with `gh pr create --base main --head <branch> --title "..." --body-file <file>`. Start its body with `Closes #<number>` so merging into `main` closes the issue.
