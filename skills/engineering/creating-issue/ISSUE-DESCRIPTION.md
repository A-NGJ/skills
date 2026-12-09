# Issue descriptions

The issue body is the authoritative specification. Follow repository requirements and templates first. Use the default below otherwise; preserve required fields and disclaimers.

Add prerequisites, open questions, coordination, or approvals only when the request or known constraints require them. Omit **Related** when there are no useful links. Preserve genuine blocking relationships when drafting issue bodies; record **Parent** and **Blocked by** in the body when the tracker has no native parent or blocking links.

## Prepare the body

Read existing comments and discussion for confirmed requirements. Merge them into the authoritative body within the approved write boundary before marking work ready. Present conflicts or unapproved requirements to the operator; neither silently discard them nor promote them into scope. Keep older comments as history, and add a pointer to the body when an older comment would otherwise look like the current specification.

Use caller-provided or repository issue-body guidance.

Merge confirmed requirements into the body only after approval of the exact edit. Comments and handoffs link to the body and carry evidence, decisions, or history rather than a second specification.

## Body principles

### Durability over precision

The issue may sit in the backlog for days or weeks. The codebase will change in the meantime. Write the body so it stays useful even as files are renamed, moved, or refactored.

- **Do** describe interfaces, types, and behavioral contracts
- **Do** name specific types, function signatures, or config shapes that the agent should look for or modify
- **Don't** reference file paths: they go stale
- **Don't** reference line numbers
- **Don't** inline implementation code snippets: they go stale. Exception: include trimmed decision-encoding shapes from a prototype (state machine, reducer, schema, or type shape) under **Key interfaces**, noted as coming from a prototype and stripped of file paths.
- **Don't** assume the current implementation structure will remain the same

### Behavioral, not procedural

Describe **what** the system should do, not **how** to implement it. The agent will explore the codebase fresh and make its own implementation decisions.

- **Good:** "The `SkillConfig` type should accept an optional `schedule` field of type `CronExpression`"
- **Bad:** "Open src/types/skill.ts and add a schedule field on line 42"
- **Good:** "When a user runs `skills list` with no arguments, they should see a summary of installed skills"
- **Bad:** "Add a switch statement in the main handler function"

### Complete acceptance criteria

The agent needs to know when it's done. Every authoritative body must have concrete, testable acceptance criteria. Each criterion should be independently verifiable.

- **Good:** "Running `skills list --tag core` returns only skills carrying the `core` tag"
- **Bad:** "Tag filtering should work correctly"

### Explicit scope boundaries

State what is out of scope. This prevents the agent from gold-plating or making assumptions about adjacent features.

## Investigation for body checks

Drafting and reconciling stay in-session. When checking `Key interfaces` contracts or tracing `Worked examples` across broad read-only codebase or record inspection, follow the caller's investigation policy when invoked from another workflow (such as `managing-projects`), or inspect read-only directly.

## Default body template

```markdown
## Specification

**Category:** bug / enhancement
**Summary:** one-line description of what needs to happen

**Current behavior:**
Describe what happens now. For bugs, this is the broken behavior.
For enhancements, this is the status quo the feature builds on.

**Desired behavior:**
Describe what should happen after the agent's work is complete.
Be specific about edge cases and error conditions.

**Key interfaces:**
- `TypeName`: what needs to change and why
- `functionName()` return type: what it currently returns vs what it should return
- Config shape: any new configuration options needed

**Acceptance criteria:**
- [ ] Specific, testable criterion 1
- [ ] Specific, testable criterion 2
- [ ] Specific, testable criterion 3

**Out of scope:**
- Thing that should NOT be changed or addressed in this issue
- Adjacent feature that might seem related but is separate
```

## Examples

### Good body specification (bug)

```markdown
## Specification

**Category:** bug
**Summary:** Skill description truncation drops mid-word, producing broken output

**Current behavior:**
When a skill description exceeds 1024 characters, it is truncated at exactly
1024 characters regardless of word boundaries. This produces descriptions
that end mid-word (e.g. "Use when the user wants to confi").

**Desired behavior:**
Truncation should break at the last word boundary before 1024 characters
and append "..." to indicate truncation.

**Key interfaces:**
- The `SkillMetadata` type's `description` field: no type change needed,
  but the validation/processing logic that populates it needs to respect
  word boundaries
- Any function that reads SKILL.md frontmatter and extracts the description

**Acceptance criteria:**
- [ ] Descriptions under 1024 chars are unchanged
- [ ] Descriptions over 1024 chars are truncated at the last word boundary
      before 1024 chars
- [ ] Truncated descriptions end with "..."
- [ ] The total length including "..." does not exceed 1024 chars

**Out of scope:**
- Changing the 1024 char limit itself
- Multi-line description support
```

### Good body specification (enhancement)

```markdown
## Specification

**Category:** enhancement
**Summary:** Support optional skill deprecation notices in SKILL.md frontmatter

**Current behavior:**
Deprecated skills can only be removed outright or noted in prose inside the
skill body. Callers and CLI listings have no structured way to surface a
deprecation warning or replacement skill before removal.

**Desired behavior:**
Skills may declare an optional `deprecated` frontmatter entry naming the reason
and an optional replacement skill. Listing and loading a deprecated skill
surfaces a warning while continuing to load the skill.

**Key interfaces:**
- The `SkillMetadata` type: add an optional `deprecated` field carrying a
  reason string and optional `replacement` skill name
- Frontmatter parsing and `skills list` output formatting: read `deprecated`
  and emit a single warning on load without failing

**Acceptance criteria:**
- [ ] Skills without `deprecated` frontmatter behave identically to today
- [ ] Frontmatter with `deprecated` populates `SkillMetadata.deprecated`
- [ ] `skills list` marks deprecated entries with their reason and replacement
      when present
- [ ] Loading a deprecated skill emits one warning and still returns the skill

**Out of scope:**
- Removing deprecated skills automatically
- Versioned sunset dates
- Blocking invocation of deprecated skills
```

### Bad body specification

```markdown
## Specification

**Summary:** Fix the loader bug

**What to do:**
The skill loader is broken. Look at the main file and fix it.
The function around line 150 has the issue.

**Files to change:**
- src/loader/handler.ts (line 150)
- src/types.ts (line 42)
```

This is bad because:
- No category
- Vague description ("the skill loader is broken")
- References file paths and line numbers that will go stale
- No acceptance criteria
- No scope boundaries
- No description of current vs desired behavior

## Worked examples

Add a worked example before Acceptance criteria when an implementer must reason about a non-obvious data shape, grain, calculation, state transition, tie-breaker, or other invariant. Examples include one logical entity spread across multiple rows or sections, a derived numerator and denominator, deduplication precedence, or an input-to-output transformation a naive approach would get wrong. Omit it for straightforward work.

- **Walk one concrete instance end to end.** Within the approved read boundary, choose one real record or scenario with verified identifiers and values from the data, codebase, or issue evidence. Trace it across every relevant section, version, or step so the invariant is visible. Never invent plausible-looking records; use a clearly labeled minimal synthetic case when no real data exists yet.
- **Show how the parts reconcile and identify the trap.** Demonstrate how counts sum, partition, or transform, and explain the tempting mistake: for example, why an unweighted average across unequal denominators gives the wrong headline figure, or why averaging same-date reruns is wrong when only one version should count.
- **End with the actionable rule.** State the exact filter, join, grain, tie-breaker, or transition the implementation must honor.
