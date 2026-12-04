# Multi-issue decomposition

Break a clear plan, spec, conversation, or oversized issue into dependency-ordered slices that each land green in one pull request.

## Preconditions

1. **Gather context.** Work from the conversation context and any referenced spec or source issue (reading its full body, comments, and linked work).
2. **Verify clarity and size.** Keep work that fits one pull request and one context window as a single issue (`orchestrating` handles commit-level steps within one PR). When product intent or design choices remain unsettled, pause slicing and resolve narrow gaps with targeted operator questions or route foggy work to `shaping`.
3. **Ground in the codebase.** Match titles and contracts to `GLOSSARY.md` and ADRs. When unfamiliar code, prefactor seams, or blast radius across packages or subsystems need broad codebase inspection, split it into per-package or per-subsystem read-only questions through [Investigation](INVESTIGATION.md).

## Slice rules

Give each slice its **blocking edges**—only the slices that genuinely gate starting it. Slices with no blockers form the immediate **frontier**. Every slice must land green and be verifiable on its own so `orchestrating` can verify and review each pull request independently.

- **Vertical tracer bullets (default).** Cut a narrow, complete path through every touched layer (schema, API, UI, tests) that delivers end-to-end verifiable behavior within one fresh context window. Sequence any prefactoring slices first ("make the change easy, then make the easy change"). Avoid horizontal single-layer slices.
- **Expand–contract (wide refactors).** When one mechanical change (renaming a column, retyping a shared symbol) has a codebase-wide **blast radius** where a single edit breaks too many call sites for a tracer bullet, sequence it in three green stages:
  1. **Expand:** add the new form beside the old so existing callers stay green.
  2. **Migrate:** move callers over in batches sized by blast radius (per package or directory), each batch its own slice blocked by the expand slice and green on its own while the old form remains.
  3. **Contract:** remove the old form once no caller remains, in one slice blocked by every migrate batch.

## Stage 1: Confirm the slice graph

Before drafting full issue bodies, present the proposed breakdown as a numbered list showing for each slice:

- **Title:** short descriptive name in domain vocabulary
- **Blocked by:** gating slice numbers/titles, or `None (can start immediately)`
- **What it delivers:** one-line end-to-end behavior (or migration batch boundary)

Confirm with the operator:

- Granularity (merge slices that belong in one PR; split slices that exceed one context window)
- Blocking-edge minimality (every edge represents a real gate)
- Scope completeness against the source plan, spec, or parent issue

Done when the operator approves the slice graph, or immediately after presenting it when the bounded request was read-only.

## Stage 2: Draft and publish blockers-first

When tracker or repository writes are in scope:

1. **Draft bodies.** Run **Draft or reconcile issue bodies** (`ISSUE-DESCRIPTION.md`) to prepare one complete specification per approved slice, plus its proposed parent/blocking links, any policy-defined labels from `docs/agents/labels.md` (distinguishing labels that mean *spec complete* across all slices from labels that mean *unblocked now* on frontier slices only), and target tracker or file writes. Leave any source parent issue open and unmodified unless the operator explicitly approves changing or closing it.
2. **Confirm writes.** Present the exact specifications and side effects for approval under `WRITE-APPROVAL.md`.
3. **Publish in dependency order.** Following `docs/agents/issue-tracker.md`, create blockers before dependents so blocking edges reference real identifiers:
   - **Local markdown tracker:** write one file per slice at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01` in dependency order (one slice per file, never a combined file), recording `Parent` (when applicable) and `Blocked by` in the body alongside any configured workflow state.
   - **Issue tracker (GitHub, GitLab, Linear, …):** create one issue per slice in dependency order, using native parent/sub-issue and blocking links where the platform supports them and recording `Parent` and `Blocked by` in the body otherwise.
4. **Report.** Return the published slice identifiers in dependency order and name the initial unblocked **frontier**.
