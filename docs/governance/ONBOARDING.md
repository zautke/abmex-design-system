# Onboarding

What an agent does at the start of every session that touches the design system, in this repository or in a consumer. It is an ordered list of pointers; the rules themselves live in the documents it names. Proposed 2026-12-03.

Do the steps in order, before the first edit.

0. **Read the kb root notes `OrgPolicies` and `MessageBoard`** (project `master-kb`), all of both: the org's fundamental protocols, what is frozen, and what every agent must know today. Subagents too; the lead puts it at the top of the brief.
1. **Read [TERMS.md](TERMS.md).** All of it. Use those words, in those senses, in everything you write.
2. **Read the last five entries of the blackboard**, knowledge base note `projects/shared-design-system/blackboard`, to learn who the lead is, what is in flight and what was just decided.
3. **Append one onboarding line to the blackboard**: timestamp, model, repository and branch, the task in one sentence. If the knowledge base is unreachable, stage the line under `~/.claude/deferred-kb-sync/` and carry on.
4. **Read what your task needs**, and no more:

   | Task | Read |
   |---|---|
   | Any | [PRINCIPLES.md](PRINCIPLES.md) |
   | Build or change a component | [STYLEGUIDE.md](STYLEGUIDE.md); the component's manifest and doc if they exist |
   | Tokens, families, modes | [TOKENS.md](TOKENS.md) |
   | Bring in a donor item | "Donor intake" in [GOVERNANCE.md](GOVERNANCE.md); the item's row in [INTAKE.md](INTAKE.md) |
   | Add or change a check | [ENFORCEMENT.md](ENFORCEMENT.md) |
   | Work in a consumer | "Rules for consuming apps" in [GOVERNANCE.md](GOVERNANCE.md); section 7 of [TOKENS.md](TOKENS.md) |
   | Finish any change, before its release | "The Storybook step" in [GOVERNANCE.md](GOVERNANCE.md#the-storybook-step); delegate it to the `storybook-curator` agent |
   | Version, merge, publish | [`RELEASE_PROTOCOL.md`](../protocols/RELEASE_PROTOCOL.md) |

5. **State the class of your change** (0 to 3, "Classes of change" in [GOVERNANCE.md](GOVERNANCE.md)) in the pull request description. For a class 2 or class 3 change, stop before implementing until the owner has approved the proposal or made the ruling.
6. **Check the open decisions** at the end of [GOVERNANCE.md](GOVERNANCE.md). Do not merge anything that assumes an answer. Component contracts follow [`docs/decisions/base-library.md`](../decisions/base-library.md).
7. **Work in a worktree** branched from `development`, with a draft pull request, and run `pnpm check` before every commit.
8. **When the rules do not determine the answer**, or a word you need is ambiguous, do not invent one. File a rules defect: fix the document in your pull request, or record the question on the blackboard for the lead.
9. **Before you finish**, make the documents true again ([ENFORCEMENT.md](ENFORCEMENT.md) for a check, [INTAKE.md](INTAKE.md) for a donor item) and append a closing line to the blackboard: what shipped, what is still open, what is still running.

A lead who dispatches a subagent puts "onboard first: `docs/governance/ONBOARDING.md`" at the top of the brief. A subagent skips step 3; its lead has already written the line.
