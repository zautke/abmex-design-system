---
name: abmex-onboarding
description: Onboard an agent onto ABMEX design-system work. Use at the start of any session, and before the first edit, whenever the task touches @abmex/ui, @abmex/themes or @abmex/ai, a shared component, design tokens, a theme family or mode, the governance documents, donor intake, or the interface of a consumer (Merlyn, mdeditor, blogg, claude-export-viewer). Also use when dispatched as a subagent for such work, when resuming after a context compaction, or when the user says "onboard", "sign in" or "check in".
---

# ABMEX onboarding

The design system is worked on by many agents across several repositories. They stay consistent only if each one starts from the same word stock and the same rules, so every session begins the same way.

The protocol itself is not in this skill. It lives in one document so that it can change without this skill changing.

1. Find `docs/governance/ONBOARDING.md`:
   - in the current repository, if this is `abmex-design-system` or a worktree of it;
   - otherwise in a local checkout of `abmex-design-system`, if one exists next to the current repository;
   - otherwise fetch it: `gh api repos/zautke/abmex-design-system/contents/docs/governance/ONBOARDING.md -H "Accept: application/vnd.github.raw"`. Sibling documents are in the same folder.
2. Read it in full and do its steps in order, before the first edit.
3. Tell the user in one line that onboarding is done, and name the class of the change you are about to make.

If the document cannot be found by any of the three routes, say so and stop; do not work from memory of an earlier version.
