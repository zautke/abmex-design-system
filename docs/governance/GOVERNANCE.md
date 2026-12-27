# Governance

How decisions are made, how changes and donor components get in, and how things are retired. Proposed 2026-12-03; see "Decisions waiting for the owner" at the end.

## Scope

These rules cover the `abmex-design-system` repository and every organization app that renders an interface: Merlyn (`wxt-prompt`), mdeditor, blogg, claude-export-viewer and any new one. They also set the status of the donor libraries.

| Repository | Status from now on |
|---|---|
| `abmex-design-system` | The design system. All new shared components, tokens and themes land here. |
| **`packages/ui` (`@abmex/ui`) in this repository** | **FROZEN (owner, 2026-12-08; enforced since 2026-12-27).** No code, stories, version, publish or new consumer. It is private, outside the version lockstep, and `check-governance.mjs` fails on any change to it. What is needed from it is ported to `@abmex/ui-v2` on the component contract. |
| `donor-design-system` (`@braisenly/ui`), `donor-braisenly-design`, `donor-braisenly-ui` | Donor design systems. Frozen. Their items of value are brought into the system, then the repositories are deleted (owner, 2026-12-03; plan in [INTAKE.md](INTAKE.md#execution-plan)). A fix needed by a live consumer is allowed until that consumer has migrated. |
| Merlyn, mdeditor, blogg | Contributing apps. They stay. Their shared items move into the system; app-local components are allowed only for things specific to that app (see "Rules for consuming apps"). |

## Roles

The organization is one person working with many agents, so roles describe responsibility, not head count.

| Role | Who | Decides |
|---|---|---|
| Owner | Luke Zautke | Principles, `SPEC.md` and the Base Component Contract, token architecture, new dependencies, anything breaking, every exception that outlives one release. Rulings are recorded verbatim in the knowledge base. |
| Lead | The agent session the owner assigned as lead (recorded on the shared blackboard) | Triage, intake classification, sequencing, keeping this folder and the gate register true. Proposes; does not ratify. |
| Contributor | Any agent or person opening a pull request | Implementation inside the rules. Files a rules defect when the rules do not determine placement or shape. |
| Consumer's agent | The agent or person working in a consumer | Reports gaps upstream; does not fork or re-implement. |
| Review bots | Copilot, Codex | Findings are checked against these rules before acting; a finding whose premise does not hold here is declined with a one-line reply naming the rule. |

## Classes of change

Every pull request states its change class. The change class sets what is required before merge. All classes need green CI, review-bot findings addressed and the [Storybook step](#the-storybook-step) done.

| Class | Examples | Required before merge |
|---|---|---|
| 0. Repair | Bug fix, accessibility fix, test, doc correction, internal refactor with no public change | Tests that fail without the fix |
| 1. Additive | New prop, part, variant, token in an existing category, new story | Manifest and docs updated; a named consumer that needs it |
| 2. New surface | New component, new token category, new family, new subpath export, new runtime or peer dependency | A short proposal approved by the owner before implementation (template below); intake record if it comes from a donor project |
| 3. Normative or breaking | Change to principles, `SPEC.md`, the Base Component Contract or this folder; removal or rename of anything published; change of default behaviour | Owner ruling recorded in the knowledge base; migration notes; list of affected consumers; deprecation step where the release protocol allows one |

Roughly: class 0 and 1 are self-service, class 2 needs a yes, class 3 needs a ruling.

### Proposal template (class 2)

Put this in the pull request description or a knowledge-base note linked from it.

1. **Need.** Which consumer needs it, and what they do today.
2. **Searched.** What in the system was checked for overlap, by name and by function. Which gap ID it fills, if any.
3. **Kind and parts.** Atom or compound; the part list; which package (`themes`, `ui` or `ai`) by the placement rule.
4. **Contract.** Props, states, events, keyboard behaviour, tokens used.
5. **Dependencies.** Anything new, with size and licence.
6. **Not doing.** What was left out and when it would be added.

## The Storybook step

Owner ruling, 2026-12-21: updating the Storybook is a mandatory step that every release depends on. A package version is not released until the served Storybook shows the same sources.

1. **Stories land with the change.** A pull request that adds or changes a component, part, variant, state, hook, token or theme carries its new or updated stories. "Stories later" is not an option. Frozen `@abmex/ui` takes no stories, because it takes no change.
2. **Delegate it.** When the implementation is complete, the implementing agent hands the step to the `storybook-curator` agent (`~/.agents/agents/storybook-curator.md`) with the worktree path, the branch and the list of changed items. An agent that cannot spawn it follows the skills `storybook-story-authoring` and `storybook-release-gate` itself.
3. **Deploy and verify before the merge.** After the release commit has merged `development` in, `pnpm release:storybook` builds the Storybook, deploys it to the address in `apps/storybook/.env`, checks what the live site serves and writes the receipt `apps/storybook/storybook-release.json`. The receipt is committed on the task branch.
4. **The gate.** `pnpm check:storybook-release` fails when the receipt does not match the sources. It runs on every ready pull request, on every push to `development` and before every publish. The receipt is never edited by hand, and there is no exemption for a small change: if the sources a Storybook build reads are unchanged, the receipt is still valid and nothing needs redoing.
5. **After the merge**, `python3 -B scripts/storybook_release.py --verify` on `development` confirms that no other branch has replaced the live site; if one has, deploy again from `development`.

## Donor intake

A donor item is any component, feature, token or theme that lives in a donor project, outside this repository. [INTAKE.md](INTAKE.md) holds the ranked backlog.

Every donor item gets exactly one disposition:

1. **Import.** The system has no functional equivalent. It is rebuilt here as a new component (class 2).
2. **Contribution.** The system has the same or a very similar component. Named features are added to that component (class 1). No second component is created.
3. **Declined.** The system's version is better, or the item is unfinished, not viable or bound to one app. The reason is recorded so it is not re-proposed.

Steps for an import or a contribution:

1. **Record.** Add or update the row in `INTAKE.md`: donor path and commit, disposition, counterpart in the system, features to bring, dependencies.
2. **Parity list.** Write down the donor behaviours that must survive, including keyboard behaviour, edge cases and what its consumers rely on. This list becomes the test list.
3. **Rebuild on system parts.** Use system components, tokens and the engine. Donor styling, wrappers and framework couplings (`next/*`, app stores, Radix where the engine already covers the pattern) do not come along. Donor tokens map to existing semantic tokens first; a missing meaning is added to `@abmex/themes` with a note of where it came from.
4. **Two compositions.** Show the donor item's original composition and one materially different composition from the same public parts.
5. **Migrate the consumer.** The donor item's consumer switches to the system version in a follow-up pull request in its own repository. The donor copy is then deleted or marked deprecated there.
6. **Close.** Update the `INTAKE.md` row with the release that shipped it.

A donor file is never copied in unchanged, and a donor item is never imported "for now" to be fixed later.

## Component lifecycle

Status lives in the component manifest and changes only through the transition script once it exists (CF-17); until then a status change is a class 1 pull request that lists the gate evidence.

| Status | Meaning | Gates to enter |
|---|---|---|
| draft | In the repository, not exported from a stable entry | Manifest exists |
| alpha | Exported under `/experimental` | Tokens only, state vocabulary, accessibility scan, unit tests |
| beta | Exported normally, contract may still change in a minor | Full test and story floor, keyboard tests, docs |
| stable | Contract changes only by addition | Two compositions shown, one real consumer on it for a release |
| deprecated | Still works, warns in development, has a named replacement | Replacement is stable; consumers listed |

Components that exist today without a manifest are treated as beta. Bringing each one under the checks is tracked in [ENFORCEMENT.md](ENFORCEMENT.md).

## Deprecation and removal

1. Mark deprecated in the manifest and the docs, name the replacement, add a development-only warning.
2. Keep the old name working as an alias. For tokens, the old custom property maps to the new one.
3. List the consumers that still use it (search the consumer repositories) and open an issue or pull request in each.
4. Remove no earlier than the next promotion to `main`, and only after at least one `development` release shipped with the deprecation. A removal is a class 3 change.

The version numbers themselves follow [`RELEASE_PROTOCOL.md`](../protocols/RELEASE_PROTOCOL.md): a merge into `development` bumps MINOR, promotion to `main` bumps MAJOR.

## Exceptions

A rule can be waived for one place in the code when following it is impossible or clearly worse.

- The waiver is written at the site: `/* abmex-exempt(<rule-id>): <reason> */`.
- Waivers are counted by the checks; the count is reported in CI and may only fall without an owner ruling.
- A waiver that should outlive the next release needs the owner's approval, recorded with the reason.
- The ratchet baseline (`scripts/governance-baseline.json`) is not an exception list. It records debt that existed when a rule gained its check, and entries only ever leave it.

## Rules for consuming apps

1. **Use the published packages** at a released version. No vendored copies of `@abmex/*` inside an app repository, and no workspace links to a design-system checkout in committed configuration.
2. **Stay current.** An app is at most two `development` releases behind. Upgrades are routine work, not projects. (Today Merlyn pins `0.7.0-next.11` and mdeditor vendors `0.6.4` against a current `0.11.0`.)
3. **Do not rebuild what exists.** If the system has the component, use it. If it lacks a feature, open an issue or pull request here. A local wrapper is allowed as a stopgap only with a link to that issue in a comment at the wrapper.
4. **Local components are for local things.** A component may live in an app when it encodes that app's domain, data or layout. The moment a second app wants it, it is proposed for intake.
5. **Tokens only.** Apps style with the system's semantic tokens and utilities. No raw palette utilities (`slate-500`), no literal colours, no private copies of token files. App-specific values are defined as app tokens that alias system tokens.
6. **Themes come from `@abmex/themes`.** An app selects a family and a mode; it does not ship its own mode switch logic or its own colour scales. A new look is a new family proposed here.
7. **No reaching inside.** Style and test through documented parts (`data-slot`) and states (`data-*`, `aria-*`). Deep imports of files that are not documented entry points are not supported.

## Records

| What | Where |
|---|---|
| Owner rulings | Knowledge base, the rulings ledgers under `projects/design-system/ssot-component-spec/` and the shared blackboard |
| Rules | This folder, `SPEC.md`, the Base Component Contract |
| Gate status | [ENFORCEMENT.md](ENFORCEMENT.md) |
| Donor backlog and outcomes | [INTAKE.md](INTAKE.md) |
| Release history | `packages/ui/CHANGELOG.md` and the release ledgers named in the release protocol |
| Multi-agent coordination | Knowledge base, `projects/shared-design-system/blackboard` (append-only) |

A change to this folder is a class 3 change and is listed in the changelog entry of the release that carries it.

## Decisions waiting for the owner

Each has a recommendation so work can proceed in the recommended direction on a branch while the ruling is pending. Nothing below is merged as policy before the ruling.

**D1. Which contract document wins where they disagree.** `SPEC.md` (ruled 2026-10-10) says polymorphism is `render` only (CF-11), there is no `unstyled` prop (CF-06), and the styling surface is `className`, `style` and `classNames` (CF-07). The Base Component Contract revisions 0.7 to 0.9 (approved 2026-10-21 to 2026-10-26) adopt `as`, `unstyled`, `slots` and `slotProps`, and the six shipped foundation components implement that. Neither document says it supersedes the other.
*Ruled by the owner on 2026-12-06:* the later ruling stands. CF-06, CF-07 and CF-11 are amended to the Base Component Contract wording and every other spec row is kept as is. See [`docs/decisions/base-library.md`](../decisions/base-library.md). Reason: it is the more recent approval, it is implemented and tested, and it is what consumers already import. The alternative is to rewrite the six foundation components to the spec and treat the contract's three points as withdrawn.

**D2. When `@abmex/ai` is created.** The package model has been ruled, but the package does not exist on `development` (open pull request #8 adds it together with persistence code), so AI-domain components (model picker, provider settings, MCP server list, LLM token counter, context-window meter, approval request and others) and `MerlynUIProvider` sit in `@abmex/ui`.
*Recommendation:* create `@abmex/ai` in the next `development` release, move those components with re-exports left behind in `@abmex/ui` marked deprecated, and remove the re-exports at the following promotion to `main`.

**D3. Token source format.** Only motion tokens are in the Design Tokens Community Group (DTCG) format. Colour comes from a Python generator that also enforces contrast.
*Recommendation:* keep the generator as the source of truth for colour, because its contrast and identity gates work and have no equivalent elsewhere. Emit a DTCG 2025.10 file as an additional output for tools. Author new non-colour categories (spacing, type scale, layering, opacity) directly in DTCG next to the motion file. Do not adopt a new token build tool now; revisit when Style Dictionary documents full 2025.10 support.

**D4. Mode and family attributes.** `data-theme` currently means mode for Phosphor and family for CEV, and three defaults disagree.
*Ruled by the owner on 2026-12-06:* `data-theme` selects the family, `data-mode` selects light or dark, everywhere. The Tailwind `dark:` and `light:` variants are defined in the one-line form on `data-mode` only. The `.dark`/`.light` classes and `data-theme="dark|light"` stopped selecting a mode in release 0.13.0; that release is a breaking change for any consumer that still sets them, and its CHANGELOG entry says so. Details in [TOKENS.md](TOKENS.md).

**D5. Donor repositories.** Ruled by the owner on 2026-12-03: the three donor design systems were renamed with a `donor-` prefix, are frozen, and are deleted once their items of value are in the system. The contributing apps stay. The plan is in [INTAKE.md](INTAKE.md#execution-plan).

**D6. Token lint tool.** No token lint exists. *Recommendation:* trial `@evilmartians/design-lint` (Tailwind v4 token rules for Oxlint and ESLint) in warning mode on `packages/ui`, alongside the ratchet script, and promote its rules to errors one at a time. It is a new development dependency, hence a class 2 change.

**D7. Report schema for knowledge-base inventories** (asked on the blackboard, 2026-12-03). *Recommendation:* adopt the inventory profile as a template for future audits and add no validator. The inventories are finished; a schema check would have nothing to guard.

**D9. Base library.** Ruled by the owner on 2026-12-06: React Aria Components is the base library and HeroUI v3 is a replaceable styled layer. The decision and its ratchet are in [`docs/decisions/base-library.md`](../decisions/base-library.md).

**D8. Consumer upgrade bound.** *Recommendation:* at most two `development` releases behind, as written in the consumer rules above.
