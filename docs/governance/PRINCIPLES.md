# Design principles

Twelve principles, in priority order. When two pull in different directions, the lower number wins. Each one names the question it settles and how a reviewer or a check can tell it was followed. Principles 1 to 4 restate documents the owner has already ruled on; 5 to 12 are proposed.

## 1. Everything has a place before it exists

The system is a set of Composable Compound Components. There are two kinds of component and no others: an **atom** contains no other component of the system, and a **compound** is composed of atoms and compounds. Depth comes from composition and is never declared. For any new element, the rules must say what it is and where it goes without a person arbitrating. If someone has to decide, the rules have a hole, and the hole is filed as a defect in the rules.

*Test:* a contributor can fill in a component's kind, parts and folder from [STYLEGUIDE.md](STYLEGUIDE.md) alone. Source: `concept/Composable Compound Components` (CCC-1 to CCC-6), `SPEC.md` section 0.1.

## 2. Composition, never rank or inheritance

No tiers (`atoms`, `molecules`, `primitives`, `core`, `patterns`), no `Base*` names, no `extends`, no variant modelled as a separate component. The only structural rule between components is that the composition graph has no cycles. Packages point one way: `ai` uses `ui`, `ui` uses `themes`.

*Test:* the vocabulary and dependency checks in [ENFORCEMENT.md](ENFORCEMENT.md) pass. Source: CCC-3, CCC-4, CF-03, CF-04.

## 3. A rule without a check is advice

Every rule in this folder names the check that enforces it, where that check runs, and its status. A rule whose check does not exist yet is listed as unenforced, and reviewers treat it as advice until the check lands. Checks that cannot pass on existing code start as a ratchet: the current violations are counted, and the count may only fall.

*Test:* every row of the gate register has a status; no document claims a gate that the register shows as absent. Source: `SPEC.md` section 0.4.

## 4. Tokens are the only source of visual values

Components never contain a colour, size, shadow, duration or stacking number. They use semantic tokens from `@abmex/themes`. If the value needed has no token, the token is added first. Token names say what a thing is (first token layer) or what it does (second token layer), never which mode it is for.

*Test:* token lint and the ratchet's raw-colour rule. Source: CF-10, `concept/two-layer-design-token-architecture`.

## 5. Accessible by construction

Keyboard operation, focus management, names, roles and announcements are part of a component's contract, on the same footing as its props. A component that traps focus, hides a control from the keyboard or changes state silently is broken, whatever it looks like. Reduced motion, forced colours and 200% zoom are supported states.

*Test:* each component passes an automated accessibility scan in every story and a keyboard test for its pattern in the ARIA Authoring Practices Guide. Source: CF-16.

## 6. One of each

The system holds one implementation of each concept: one Button, one tab system, one code block, one way to switch modes. A second implementation is only ever a named variant of the first, or it is a defect. Before building, search the system; before importing a donor item, name the existing component it overlaps.

*Test:* the intake record for every new component names what it was compared against. Evidence that this is needed: the destination audit found two Button systems, two tab systems and two palette generators (GAP-C1, C2, C3).

## 7. The system knows nothing about its consumers

No consumer's name, storage key, product copy, screen layout or network call appears in `@abmex/ui`. A component that needs data takes it through props; a component that needs a side effect takes a callback. Opinionated wiring for AI products lives in `@abmex/ai` behind seams that can be replaced, and every part still renders with no provider.

*Test:* the ratchet's consumer-name rule; the provider-free render check (CF-27); the placement gate (CF-20). Evidence: `MerlynUIProvider` and a hardcoded `localStorage` key ship in `@abmex/ui` today (GAP-D1).

## 8. Working defaults, replaceable parts

A component works when dropped in with no configuration. Everything a consumer could reasonably want to change (content, styling, behaviour, state ownership) is reachable through a named part, a controlled prop or a token, never by reaching into internal structure.

*Test:* each compound is shown in two materially different compositions built from the same public parts. Source: Base Component Contract principles 3, 4 and 13.

## 9. Add, do not break

Published names, props, defaults, tokens and CSS entry points are a promise. They change by addition. Removal goes through deprecation with a warning, an alias and at least one minor release, and renames ship with the old name still working.

*Test:* an export or token deleted without a deprecation record fails review, and later the lifecycle check (CF-17). Evidence: the `--ph-*` token prefix was removed with no alias and left about 50 stale references in mdeditor.

## 10. Bring behaviour, rebuild structure

Donor code is evidence of what users need. What moves into the system is the behaviour and its contract, rebuilt on the system's own parts and tokens. Donor files are not copied in wholesale, and a donor feature joins the existing component when one exists.

*Test:* each intake item is classed as import, contribution or declined before any code is written, and lands with a parity list of donor behaviours kept. Source: Base Component Contract principles 1, 2 and 12.

## 11. Evidence over claims

"Done" means the check ran and passed, and the report says which check. Anything inferred from reading source is labelled as inferred. Documents state what is true today; plans are labelled as plans.

*Test:* pull requests cite check output; docs that drift from code are defects (GAP-A9).

## 12. Less surface

The smallest public surface that meets the need. No prop without a present use, no abstraction with one implementation, no second export path for the same thing. Deleting beats adding.

*Test:* reviewers ask of every new prop, part and export which existing consumer needs it.
