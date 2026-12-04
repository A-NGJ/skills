# Investigation

Before choosing delegated investigation, confirm all four prerequisites for the bounded question:

- **Runtime.** Check that the active subagent dispatch interface accepts an explicit model per call. Profile-level model defaults do not qualify.
- **Route.** Load `model-routing`. Use its repository lookup and route format to confirm that the assignment repository's `.model-routing.json` is readable, valid JSON, and has a `researcher` entry for the intended tier with a model reference in the runtime's supported syntax.
- **Research skill.** Resolve `research` through the harness's active skill discovery and read that installed copy. Confirm it exposes **Capability check**; a repository copy or inactive installation does not establish this.
- **Profile and evidence.** Apply that **Capability check** to confirm an active `researcher` profile can read the required sources or a coordinator-prepared evidence packet that covers them.

If any prerequisite is missing, invalid, or unconfirmed, name the limitation once in one line and perform the bounded read-only inspection in-session. Do not dispatch an access probe or start a routing repair for a failed prerequisite.

If all prerequisites hold, dispatch `researcher` directly without running `research`'s decomposition workflow. Every dispatch must pass `research`'s **Capability check** and the unchanged `model-routing` workflow, including its route revalidation and model availability check. Follow `model-routing` for any failure it encounters; never substitute a model silently. Give each `researcher` one bounded question with its confirmed source access, any prepared evidence packet, and gaps.

## Shaping briefs

Split broad inspection into independent, bounded, purely factual questions that can run in parallel. Each brief asks one question, names its sources or evidence packet and known gaps, and returns facts with file paths, symbols, or record references. Keep judgment out of briefs: policy, ADR interpretation, slicing, prioritization, and disposition stay with the coordinator.

- **Default tier: `fast`.** Route each brief to `fast` through `model-routing`.
- **Escalate only** when the coordinator has verified an evidence conflict between sources, or the question traces a multi-step invariant that exceeds `fast`. Record the conflict or invariant in the brief and the escalation tier for that one brief.
- **Dependent questions are sequenced; independent questions run in parallel.** When question B needs answer A, dispatch A first and dispatch B only after A returns. Independent questions may run in parallel even when their results will later be compared. The coordinator compares and reconciles returned facts and makes every judgment in-session.

## Duplicate and prior-rejection shortlisting

For a large duplicate or prior-rejection scan, a `fast` `researcher` may shortlist semantically similar records. Use this only after the gate above passes, over one of:

- **Local Markdown tracker records** the coordinator has confirmed readable in-session.
- **A sanitized packet** the coordinator prepared under **Capability check** step 2, with record identifiers and observation timestamps.

The coordinator keeps in-session: tracker CLI or API calls, pagination and enumeration, credentials, writes, and the final duplicate, closure, or rejection judgment. Each shortlisting brief names its record set or packet, asks for candidate record identifiers with the cited passage supporting each, and returns no verdict. The coordinator verifies every cited passage before relying on a candidate.
