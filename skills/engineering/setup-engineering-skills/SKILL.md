---
name: setup-engineering-skills
description: "Configure this repo for the engineering skills: capture project context and set up its issue tracker, label vocabulary, and domain doc layout. Run once before first use of the other engineering skills."
disable-model-invocation: true
---

# Setup Engineering Skills

Scaffold the per-repo configuration that the engineering skills assume:

- **Project context**: a short description in the repo's root agent instruction file, alongside the policy links
- **Issue tracker**: where issues live (GitHub by default; local markdown is also supported out of the box)
- **Labels**: any workflow, category, or priority labels this repo's tracker already carries
- **Domain docs**: where `GLOSSARY.md` and ADRs live, and the consumer rules for reading them (single-GLOSSARY only — this variant has no map layout)
- **Verification**: the test and check commands agents run, when `orchestrating` is installed

This is a prompt-driven skill, not a deterministic script. Explore, present what you found, confirm with the user, then write.

## Process

### 1. Explore

Look at the current repo to understand its starting state. Read whatever exists; don't assume:

- `git remote -v` and `.git/config`: is this a GitHub, GitHub Enterprise Server, or GitLab repo? Which one, and which host?
- `AGENTS.md` and `CLAUDE.md` at the repo root: does either exist? Is there already an `## Agent skills` section in either? Identify any existing project description, whether under `## Project` or elsewhere.
- `README.md` and relevant project docs: what evidence is there for the project's purpose, audience, responsibilities, and non-goals?
- `GLOSSARY.md` at the repo root and `docs/adr/`
- `docs/agents/`: does this skill's prior output already exist?
- `.scratch/`: a sign that a local-markdown issue tracker convention is already in use
- Is `managing-projects` installed? (a skill folder alongside this one, or in your available skills.) When it is installed on a label-capable tracker, inspect existing tracker labels (`gh label list` / `glab label list`, or ask if neither CLI is available) for workflow/readiness, category, or priority labels. Section B runs only when `managing-projects` is installed and existing workflow, category, or priority labels are present.
- Is the `orchestrating` skill installed? This decides whether Section D runs. If it is, also check for a GitHub Project linked to the repo (`gh project list --owner <owner>` and, when one is found, its Status field and options via `gh project field-list <number> --owner <owner> --format json`), existing `todo` / `in-progress` labels, and the documented branch naming and merge policy (`CONTRIBUTING.md`, `AGENTS.md`, `CLAUDE.md`, CI), plus test and check commands for Section E.

### 2. Present findings and ask

Summarise what's present and what's missing. Then take the sections in order. One section, one answer, then the next.

Lead each section with the recommended answer so the user can accept it in a word. Give a one-line explainer only when the choice genuinely branches; skip the section entirely when exploration already settled it (Section B when no existing tracker labels warrant it). When `docs/agents/issue-tracker.md` already exists, treat re-running as an incremental update: keep confirmed settings and prompt only for missing or changed entries unless the user asks to switch trackers or restart from scratch.

**Project context.** Before Section A, ask these three questions one at a time, leading each with an answer suggested by repository evidence. Ask the user to confirm or correct it; where the repo leaves a gap, ask rather than inventing an answer.

1. What does this project do?
2. Who is it for?
3. What are its main responsibilities and explicit non-goals?

If a project description already exists, first propose keeping it or revising it. Keeping it satisfies this section; revising it uses the three questions to settle the changes. Preserve the existing description unless the user approves a revision, and include any proposed move or consolidation in the draft.

Condense confirmed answers into 2–4 sentences for `## Project` in the root instruction file selected in step 4. Keep this inline, alongside `## Agent skills`; the existing policy configuration and links stay intact. Include the description in step 3's draft before writing.

**Section A: Issue tracker.**

> Explainer: The "issue tracker" is where issues live for this repo. Some skills read from and write to it. They need to know whether to call `gh issue create`, write a markdown file under `.scratch/`, or follow some other workflow you describe. Pick the place you actually track work for this repo.

Default posture: these skills were designed for GitHub. Read the hostname in the `git remote` URL, not just whether it's `github.com`: a self-hosted host still names its platform (`gitlab.example.com`, `*.ghe.com`). If it points at `github.com`, propose GitHub. If the hostname contains `gitlab`, propose GitLab (self-hosted or `gitlab.com` alike). If the hostname contains `github` (a GitHub Enterprise Server instance) or is otherwise unrecognized, propose GitHub Enterprise Server and confirm the hostname with the user before recording it. Otherwise (or if the user prefers), offer:

- **GitHub**: issues live in the repo's GitHub Issues (uses the `gh` CLI)
- **GitHub Enterprise Server**: same as GitHub, but on a self-hosted instance. `gh` doesn't always resolve a self-hosted host from the git remote the way it does for `github.com`, so every command needs `GH_HOST=<host>` set first. Ask for the hostname (e.g. `novonordisk.ghe.com`) and record it.
- **GitLab**: issues live in the repo's GitLab Issues (uses the [`glab`](https://gitlab.com/gitlab-org/cli) CLI)
- **Local markdown**: issues live as files under `.scratch/<feature>/` in this repo (good for solo projects or repos without a remote)
- **Other** (Jira, Linear, etc.): ask the user to describe the tracker conventions in one paragraph, including the **Issue link** rule; when Section D runs, Section D also captures the required **Workflow state** operations explicitly

Confirm the **Issue link** rule in **Conventions**: on GitHub and GitLab, starting the PR/MR body with `Closes #<number>` above `## Summary` (noting that GitHub auto-links and auto-closes via `Closes #<number>` only for merges into the repository default branch); on local markdown, `none`; on other trackers, ask for the tracker's PR/MR linking syntax (such as a ticket key in the title or body) or `none`.

Record the choice in `docs/agents/issue-tracker.md`. Each GitHub, GitLab, and local-markdown template carries a **Workflow state** section: keep it only when Section D runs, and delete it otherwise.

**Section B: Label vocabulary.** Skip this section entirely unless `managing-projects` is installed and exploration found existing workflow/readiness, category, or priority labels on the tracker (local-markdown trackers and trackers without those labels need no `labels.md`).

When existing labels qualify, propose documenting only the tiers found in exploration and ask the user to confirm:

> Document the existing tracker labels in `docs/agents/labels.md`? (recommended: **yes**)

Include only tiers the tracker already carries:

- **Workflow / readiness tier** (what stage or readiness an issue has): intake, waiting-for-info, agent-ready, human-only, or wontfix-style labels the tracker already uses, with their operational meanings.
- **Category tier** (what kind of work): `bug`/`enhancement`-style labels, alongside a `decision` entry when the tracker uses decision tickets — issues resolved by choosing an answer, not by shipping a deliverable.
- **Priority tier** (how urgent): the tracker's existing priority scale and ordering (noting any unassessed sentinel such as `p0` meaning "not yet assessed" rather than "most urgent").

Omit any tier whose labels don't exist in the tracker — don't invent labels the repo doesn't use.

**Section C: Domain docs.** Single-GLOSSARY only: one `GLOSSARY.md` + `docs/adr/` at the repo root. Write it without asking — this variant of the skill has no multi-GLOSSARY or map layout to offer.

**Section D: Workflow state.** Skip this section entirely if the `orchestrating` skill isn't installed. It fills the **Workflow state** section of `docs/agents/issue-tracker.md`, which `orchestrating` requires before it starts. Every required entry must be recorded explicitly — use `none` when an operation is opted out or unsupported by the tracker.

- **State.** If exploration found a GitHub Project board, propose recording its runnable identifiers: project number, owner, project node ID, Status field name/ID, and option names/IDs for queued, in-progress, and optional PR-open column (such as `In Review`, or `leave` if unchanged on PR open), plus adding the issue with `gh project item-add` when not yet on the board. For a GitLab board, record the board name and the backing labels for queued, in-progress, and optional MR-open state. Otherwise propose the fallback labels `todo` and `in-progress`; a closed issue counts as done, so there is no `done` label. Create any missing fallback labels once the user confirms.
- **Assignee.** On assignee-capable trackers (GitHub, GitLab, Other), propose auto-assigning the authenticated operator on start (and unassigning on local-end revert), or `none` to opt out of assignee management. On local markdown, record `none`.
- **Branch naming.** If exploration found a documented convention, propose recording it. Otherwise propose the fallback `<type>/<issue-id>-<slug>`, where type is `feature`, `bugfix`, or `hotfix`.
- **Integration base.** Propose the branch issue work merges into from the documented policy, or the verified repository default if no policy specifies one. For a local-only repository, confirm the local integration branch. Resolve conflicting evidence with the user and use the confirmed base consistently in the branch and PR instructions.
- **Other trackers (Jira, Linear, etc.).** Prompt explicitly for every required **Workflow state** entry — **State** (queued, in-progress, and revert commands), **Assignee** (command or `none`), **Branch naming**, **Integration base**, **Create and link a branch**, **Pull request** / **Merge request**, and **On pull request open** / **On merge request open** — rather than leaving them to freeform prose.

**Section E: Verification.** Skip this section entirely if the `orchestrating` skill isn't installed. Propose the targeted-test, full-suite, and static-check commands found in exploration (`package.json` scripts, `Makefile`, `pyproject.toml`, CI workflows, `CONTRIBUTING.md`), and ask for the full suite's typical duration and any environment needs or slow, flaky, or interfering fixtures. Record them in `docs/agents/verification.md`; specialists and reviewers run these instead of rediscovering them.

### 3. Confirm and edit

Show the user a draft of:

- The `## Project` section, or the existing description to keep, including any proposed move or consolidation
- The `## Agent skills` block to add to the same `CLAUDE.md` / `AGENTS.md` (see step 4 for selection rules)
- The contents of `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, `docs/agents/labels.md` (only when Section B ran and was confirmed), and `docs/agents/verification.md` (only when `orchestrating` is installed)

Let them edit before writing.

### 4. Write

**Pick the file to edit:**

- If `CLAUDE.md` exists, edit it.
- Else if `AGENTS.md` exists, edit it.
- If neither exists, ask the user which one to create; don't pick for them.

Never create `AGENTS.md` when `CLAUDE.md` already exists (or vice versa); always edit the one that's already there.

For a new description, add this section in the same file before `## Agent skills`:

```markdown
## Project

[2–4 confirmed sentences about purpose, audience, main responsibilities, and explicit non-goals.]
```

When keeping an existing description, leave it unchanged in its current location. When revising, update it in-place; move or consolidate it into `## Project` only as approved in step 3. If none exists, add the section once. Preserve unrelated instruction text.

If an `## Agent skills` block already exists in the chosen file, update its contents in-place rather than appending a duplicate. Don't overwrite user edits to the surrounding sections.

The block:

```markdown
## Agent skills

### Issue tracker

[one-line summary of where issues are tracked]. See `docs/agents/issue-tracker.md`.

### Labels

[one-line summary of the label vocabulary]. See `docs/agents/labels.md`.

### Domain docs

Single-GLOSSARY (`GLOSSARY.md` and `docs/adr/` at root). See `docs/agents/domain.md`.

### Verification

Targeted, full-suite, and static-check commands. See `docs/agents/verification.md`.
```

Include the `### Labels` sub-block, and write `docs/agents/labels.md`, only when Section B ran and was confirmed. When it didn't, both are omitted. Include the `### Verification` sub-block, and write `docs/agents/verification.md`, only when `orchestrating` is installed and Section E ran.

Then write the docs files using the seed templates in this skill folder as a starting point:

- [issue-tracker-github.md](./issue-tracker-github.md): GitHub or GitHub Enterprise Server issue tracker (substitute the captured hostname if Enterprise)
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md): GitLab issue tracker
- [issue-tracker-local.md](./issue-tracker-local.md): local-markdown issue tracker
- [labels.md](./labels.md): label mapping — include only the workflow, category, and priority tiers confirmed in Section B
- [domain.md](./domain.md): domain doc consumer rules, single-GLOSSARY layout
- [verification.md](./verification.md): verification commands, only when Section E ran

For "other" issue trackers, write `docs/agents/issue-tracker.md` from scratch using the user's description, including the **Workflow state** entries confirmed in Section D when `orchestrating` is installed.

### 5. Done

Tell the user the setup is complete and which engineering skills will now read from these files. Mention they can edit `docs/agents/*.md` directly later, or re-run this skill to fill in missing **Workflow state** settings, update existing sections, or switch issue trackers.
</content>
