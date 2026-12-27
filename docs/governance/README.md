# ABMEX design system governance

**Status:** proposed, 2026-12-03. Written by the lead agent of the shared design-system consolidation from seven independent project audits. Nothing here is accepted policy until the owner ratifies it; section "Decisions waiting for the owner" in [GOVERNANCE.md](GOVERNANCE.md) lists what needs a ruling. Rules that an existing ruled document already states are binding now and are marked as such.

This folder is the single place where the rules of the organization's one design system live. Every app in the organization builds its interface from `@abmex/themes` and `@abmex/ui` (and `@abmex/ai` once it exists). Everything else is a donor project. The three donor design systems (`donor-design-system`, `donor-braisenly-design`, `donor-braisenly-ui`) give up what is worth keeping and are then deleted. The contributing apps (blogg, Merlyn, mdeditor) stay, and their shared items move here. Names are fixed in [TERMS.md](TERMS.md#names).

## The documents

| Document | Answers | Binding today? |
|---|---|---|
| [ONBOARDING.md](ONBOARDING.md) | What an agent does at the start of every session, in order | Proposed. Start here. |
| [TERMS.md](TERMS.md) | The word stock: one meaning per term | Proposed |
| [PRINCIPLES.md](PRINCIPLES.md) | What we believe, in the order that settles conflicts | Principles 1–4 restate ruled documents; the rest are proposed |
| [GOVERNANCE.md](GOVERNANCE.md) | Who decides, how a change or a donor component gets in, how things are retired | Proposed |
| [STYLEGUIDE.md](STYLEGUIDE.md) | How a component is named, shaped, styled, made accessible, tested and documented | Proposed; cites the ruled spec rows it rests on |
| [TOKENS.md](TOKENS.md) | Token layers, names, categories, themes and how a mode is switched | Proposed |
| [ENFORCEMENT.md](ENFORCEMENT.md) | Every rule, the check that enforces it, and whether that check runs today | Factual register; updated with every gate change |
| [INTAKE.md](INTAKE.md) | The ranked backlog of donor components, features and tokens | Suggestion list for the owner |

## Order of authority

When two documents disagree, the higher one wins and the lower one is corrected in the same pull request.

1. The owner's recorded rulings (knowledge base, `concept/Composable Compound Components` and the rulings ledgers).
2. [`specification/SPEC.md`](../../specification/SPEC.md) with `features.json`: the component contract, features CF-01 to CF-32.
3. [`docs/continuity/BASE_COMPONENT_CONTRACT.md`](../continuity/BASE_COMPONENT_CONTRACT.md): confirmed principles for extraction and for the foundation components.
4. This folder.
5. [`packages/ui/DESIGN.md`](../../packages/ui/DESIGN.md): the visual rules of one theme family (Phosphor). It governs how Phosphor looks, never how components are built.
6. [`docs/protocols/RELEASE_PROTOCOL.md`](../protocols/RELEASE_PROTOCOL.md): versions, branches, publishing. It is the authority on its own subject.
7. Package READMEs and component docs.

Documents 2 and 3 currently contradict each other on three points. The proposed resolution is in [GOVERNANCE.md](GOVERNANCE.md#decisions-waiting-for-the-owner), decision D1.

## What changed with this folder

- Pull requests into `development` and `main` now run every gate (`.github/workflows/ci.yml`). Before, checks ran only when publishing from `main`.
- Three gates that a merge on 2026-12-01 dropped from `package.json` are back: the token generator suite, the browser variants test and the foundation type tests.
- `scripts/check-governance.mjs` is a ratchet over rules that had no other check ([ENFORCEMENT.md](ENFORCEMENT.md) lists them). Existing violations are counted in `scripts/governance-baseline.json`; the count can only go down.

## Evidence

The audits behind these documents are in the knowledge base under `projects/shared-design-system/opus-inventory/`: one inventory and one candidate assessment per project, plus the destination's gap assessment whose gap IDs (`GAP-A1` and so on) are cited throughout this folder. External sources were checked on 2026-12-03 and are listed at the end of [ENFORCEMENT.md](ENFORCEMENT.md) and [TOKENS.md](TOKENS.md).
