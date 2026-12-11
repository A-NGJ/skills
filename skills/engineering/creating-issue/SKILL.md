---
name: creating-issue
description: Draft and publish an issue from a scoped idea, conversation, or shaping summary, or reconcile confirmed requirements into an existing issue body. Use when creating an issue, writing an issue description, or updating an issue body after scope is defined.
metadata:
  upstream:
    repo: "https://github.com/mattpocock/skills"
    author: Matt Pocock
    license: MIT
---

Turn a scoped idea, grilling or shaping summary, or confirmed discussion into one durable issue specification, and publish it after operator approval.

1. **Load policy and input.** Read the repo's `docs/agents/issue-tracker.md`, `docs/agents/domain.md` (plus `GLOSSARY.md` and relevant ADRs when present), and `docs/agents/labels.md` when present. Without a tracker policy, ask where to publish (for example GitHub via `gh`, a local Markdown file, or draft-only in chat). For an existing issue, read its current body and comments first. If scope or acceptance criteria still carry unresolved product or design fog, pause and route to `shaping`; if the work spans multiple pull requests, route to `managing-projects` to decompose first.
2. **Draft or reconcile the body.** Read [Issue descriptions](ISSUE-DESCRIPTION.md) and draft the title and full body—or the exact body edit when reconciling an existing issue—using terms from `GLOSSARY.md` and flagging conflicts with existing ADRs. From a converged `shaping` summary, preserve `Blocked on` dependencies (creating or naming blockers first when linked) and keep unshaped `Follow-ups` out of scope or clearly marked as separate stubs. Propose only labels documented in `docs/agents/labels.md` when present.
3. **Confirm before writing.** Present the exact proposed title, full body (or exact body edit), target tracker or file path, and any proposed labels or links, and wait for operator approval before writing. When invoked from a workflow with its own write-approval boundary (such as `managing-projects`), return the drafted specification and defer approval and publication to the caller.
4. **Publish and report.** Apply only the approved write using the repo's documented tracker convention (or write the local `.scratch/` issue file). When updating an existing issue body, mark it **Edited DD-MM-YY** and keep older comments as history, adding a pointer comment only when an older comment would otherwise look like the current specification. Report the created or updated issue number and URL (or file path) and stop there.
