# Terms

The word stock for design-system work. One meaning per term. Only terms that have been used with two meanings are listed; everything else keeps its ordinary meaning. Proposed 2026-12-03.

Using a listed term in another sense, or needing a term that is ambiguous and not listed, is a rules defect: fix the text or add the row in the same pull request.

| Term | Means | Do not use it for; say instead |
|---|---|---|
| the system, ABMEX | `abmex-design-system` and its packages `@abmex/themes`, `@abmex/ui`, `@abmex/ai`. "The design system" means this and nothing else | Any donor design system. The mode preference: write the literal `system` |
| donor | Adjective only. **Donor project**: a repository other than the system that holds reusable interface code. It is either a **donor design system** (a component library; it is emptied of value and deleted) or a **contributing app** (it stays and becomes a consumer). **Donor item**: one component, feature, token or theme in a donor project. | Never a bare noun |
| the Braisenly package | `@braisenly/ui` together with `@braisenly/design-tokens`, the only donor packages ever published to npm | Any other `@braisenly` workspace package: name it in full |
| item | Anything the system governs: component, hook, token, theme, tooling | |
| component | A React component | Tokens, themes, hooks: say "item" for the wide sense |
| atom, compound | An atom renders no other system component; a compound renders at least one | "primitive", "base", "core", "foundation" as a rank. `primitives/foundation` is only the name of an existing folder |
| part | A named element of a compound, reached by dot notation (`Tabs.Panel`) | "slot" in prose. `data-slot` is the attribute that marks a part; `slots` and `slotProps` are prop names |
| variant | A prop value that changes how a component looks | Tailwind's `dark:` and similar: say "Tailwind variant" |
| contract | One component's public surface: props, parts, states, events, keyboard map | The documents: say "Base Component Contract" or "`SPEC.md`" in full |
| token | A design token | Model usage: "LLM token" (large language model). Highlighter output: "syntax token" |
| layer | Never bare. **Token layer** (identity, role, component). **Spec layer** (build stages 1 to 7 of `SPEC.md`). **Cascade layer** (CSS `@layer`). **Stacking layer** (the `layer-*` z-index tokens). | |
| theme | The resolved combination of a family, a mode and a style | A family or a mode alone |
| family | A named set of identities and role mappings: Phosphor, CEV | "theme" |
| mode | `light` or `dark` | "theme" |
| style | The reserved third theme axis (`data-style`) | CSS in general: say "styling" |
| consumer | An app that depends on the system's packages | The agent working in it: say "the consumer's agent" |
| import, contribution, declined | The three intake dispositions. Qualify as "import disposition" when code is nearby | A code import: say "import statement" or "deep import" |
| rule | A statement in a governance document or the spec | |
| check | A script or test that tests a rule | |
| gate | A check that blocks a merge | A check that only reports |
| ratchet | A gate with a baseline count that may only fall | |
| class | Never bare for changes: "class 2 change". Bare "class" is a CSS class | |
| release | A version on `development` (MINOR bump) | The move to `main`: say "promotion" (MAJOR bump) |
| engine | HeroUI v3 with React Aria | |
| adapter | The HeroUI rename table (`adapters/heroui.css`): generated aliases from the system's role names to the variable names HeroUI's CSS reads | The type-only injection points in `ui/src/adapters/*.ts`: say "runtime interface" |
| Tailwind theme file | The `@theme inline` file that maps tokens to Tailwind utilities (`phosphor.tailwind.css`) | "bridge" |
| React Aria layer | The Tailwind entry that adds React Aria's state variants and tw-animate-css (`react-aria.tailwind.css`); imported after the Tailwind theme file by `@abmex/ui-v2` builds | "plugin file" |
| ruling | An owner decision recorded in the knowledge base | An open question: say "decision D*n*" |
| onboarding | Following [ONBOARDING.md](ONBOARDING.md) at the start of a session | "sign-in", "check-in" |

## Names

One handle per project. Use the handle exactly; never shorten a donor design system to "design system" or "the UI library".

| Handle | Repository | Packages | Kind | Fate |
|---|---|---|---|---|
| ABMEX | `zautke/abmex-design-system` | `@abmex/themes`, `@abmex/ui`, `@abmex/ai` (planned) | the system | stays |
| donor-design-system | `zautke/donor-design-system` (was `design-system`) | `@braisenly/ui`, `@braisenly/design-tokens`: published | donor design system | delete after intake |
| donor-braisenly-design | `zautke/donor-braisenly-design` (was `braisenly-design`) | `@braisenly/components`, `@braisenly/components-controls`, `@braisenly/tokens`: never published | donor design system | delete after intake |
| donor-braisenly-ui | `zautke/donor-braisenly-ui` (was `braisenly-ui`) | `@braisenly-ui/core`: never published | donor design system | delete after intake |
| blogg | `zautke/next15-blog-template` | none | contributing app | stays |
| Merlyn | `zautke/wxt-prompt` | none | contributing app | stays |
| mdeditor | `zautke/react-mdveditor` | none | contributing app | stays |

On largo each donor design system's folder under `/Volumes/FLOUNDER/dev/` carries the new name, and the old folder name is a symbolic link to it so that existing file-path dependencies keep working until phase 1a migrates them.
