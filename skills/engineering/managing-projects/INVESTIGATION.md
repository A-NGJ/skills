# Investigation

Before choosing delegated investigation, confirm all four prerequisites for the bounded question:

- **Runtime.** Check that the active subagent dispatch interface accepts an explicit model per call. Profile-level model defaults do not qualify.
- **Route.** Load `model-routing`. Use its repository lookup and route format to confirm that the assignment repository's `.model-routing.json` is readable, valid JSON, and has a `researcher` entry for the intended tier with a model reference in the runtime's supported syntax.
- **Research skill.** Resolve `research` through the harness's active skill discovery and read that installed copy. Confirm it exposes **Capability check**; a repository copy or inactive installation does not establish this.
- **Profile and evidence.** Apply that **Capability check** to confirm an active `researcher` profile can read the required sources or a coordinator-prepared evidence packet that covers them.

If any prerequisite is missing, invalid, or unconfirmed, name the limitation once in one line and perform the bounded read-only inspection in-session. Do not dispatch an access probe or start a routing repair for a failed prerequisite.

If all prerequisites hold, dispatch `researcher` directly without running `research`'s decomposition workflow. Every dispatch must pass `research`'s **Capability check** and the unchanged `model-routing` workflow, including its route revalidation and model availability check. Follow `model-routing` for any failure it encounters; never substitute a model silently. Give each `researcher` one bounded question with its confirmed source access, any prepared evidence packet, and gaps.
