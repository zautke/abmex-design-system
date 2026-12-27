# Tokens and themes

The rules for design tokens: token layers, names, categories, themes, and how a family and a mode are selected. Proposed 2026-12-03. It builds on the two-layer token architecture already in force (knowledge base, `concept/two-layer-design-token-architecture`) and on spec features CF-10, CF-30 and CF-31. Decisions D3 and D4 in [GOVERNANCE.md](GOVERNANCE.md) cover the two points that change existing behaviour.

A token is governed like a component: it has one home, one name, a lifecycle, and it enters through the same change classes.

## 1. Where tokens live

All tokens are authored in `@abmex/themes`. `@abmex/ui` and `@abmex/ai` contain no token definitions except the component tokens described in section 2, and apps define only app tokens that alias system tokens.

Generated files are never edited by hand. A file is either a source or an output, and its header says which. (Today `phosphor/tokens.json` is called generated in one document and hand-curated in another; it is to be made an output of the generator.)

## 2. Three token layers

| Token layer | Names | What it says | Who may use it |
|---|---|---|---|
| 1. Identity | a noun for what the value is: `--mint`, `--pitch`, `--bone` | "this colour exists" | Only token layer 2. Never components, never apps. |
| 2. Role | what it does: `--surface`, `--fg-muted`, `--primary-hover`, `--border`, `--focus` | "this is the colour of a raised surface" | Components and apps. This is the public vocabulary. |
| 3. Component | one surface of one component: `--code-block-bg`, `--chat-bubble-user-bg` | "this component's background can be changed alone" | The component that owns it, and consumers who restyle that component. |

Rules:

- Token layer 2 aliases token layer 1; token layer 3 aliases token layer 2. No token layer skips downward, and no component token holds a raw value.
- A component token is created only when a consumer needs to restyle that one surface without changing the role everywhere. Otherwise the component uses the role directly. A component token with no user is deleted.
- The third token layer exists in the code today (about 70 aliases) without having been named in the architecture. This document names it and puts it under the rules above. Aliases with no consumer, and the stray `--oocm-text`, are debt to remove.
- An identity is named for what it is, in every family. A name such as `--cev-warning-hover-dark` is a role and a mode pretending to be an identity; such values belong in token layer 2.
- No token name contains `light` or `dark`. A role has one name, and the mode decides its value.

## 3. Categories

A design system needs every row below. "Status" is the state of the web output today, from the destination audit.

| Category | Role names (pattern) | Status |
|---|---|---|
| Colour: surfaces | `bg`, `surface`, `surface-2`, `surface-3`, `overlay` | Present |
| Colour: text | `fg`, `fg-strong`, `fg-muted`, `fg-disabled`, plus `on-<surface>` where a surface needs its own foreground | Present, `on-overlay` missing |
| Colour: intents | `primary`, `danger`, `success`, `warning`, `info`, `emphasis`, each with `-fg`, `-hover`, `-soft`, `-soft-fg` | Present |
| Colour: utility | `border`, `focus`, `link`, `selection`, `scrollbar`, `code-bg`, `code-string`, `chart-1` to `chart-5` | Present |
| Colour: syntax | `code-token-<kind>` (comment, keyword, string, number, function, tag, attribute, punctuation, inserted, deleted) | Missing as tokens; held in a script object today |
| Spacing | `space-<n>` on one scale of 0.25rem (4px) steps | Present: on the web the scale is Tailwind's `--spacing` unit (0.25rem), so `p-4` is `space-4`; the generator emits the named steps for Swift, in points |
| Size | control heights, icon sizes, icon-button sizes, measure (reading width) | Missing |
| Radius | `radius` (utility `rounded-base`), `radius-field` (`rounded-field`), `tab-flare` (`rounded-tab-flare`), `rounded-full` | Present. The names `radius-sm`, `-md`, `-lg` are not used: they are Tailwind's stock names with other values (see the rule below) |
| Border and ring | `border-width`, `ring-width`, `ring-offset` | Present; utilities `border-hairline`, `outline-focus-ring`, `outline-offset-focus-ring`, `ring-focus-ring`, `ring-offset-focus-ring` (named so they never shadow the `focus` colour) |
| Typography | families; a type scale of `text-<step>` with size and line height; weights; tracking | Present. Families (`font-sans`, `font-serif`, `font-display`, `font-mono`), `font-display-weight`, `tracking-display`, `text-2xs` (0.6875rem, 11px) below Tailwind's stock scale, which is used unchanged above it, and the named scale from `tokens.json`: `text-display-xl`, `-lg`, `-md`, `text-title`, `text-body`, `text-body-sm`, `text-label`, `text-mono`, `text-mono-sm`, `text-mono-emphasis`, each with its line height, weight and tracking |
| Shadow and elevation | `shadow-<level>`, `overlay-shadow` | Partial |
| Stacking layers | `layer-base`, `layer-sticky`, `layer-dropdown`, `layer-overlay`, `layer-modal`, `layer-toast`, `layer-tooltip` | Present (`scale.tokens.json`); utilities `z-layer-<name>` |
| Opacity | `opacity-disabled`, `opacity-muted`, `opacity-scrim` | Present (`scale.tokens.json`); utilities of the same names |
| Motion | `duration-<name>` (scale: `instant`, `fast`, `base`, `slow`, `slower`), `ease-<name>`, named animations `animate-<name>` | Present: every motion token has a utility. `duration-<name>` for all twelve durations (the unnamed `--duration` is `duration-default`), `ease-<name>` for all eight easings (`--ease` is `ease-base`, `--tab-enter-ease` is `ease-tab-enter`); the React Aria layer adds `animation-duration-<name>` for tw-animate-css and `ease-pop-in`/`ease-pop-out`. `--duration-<name>` is the one name; `--<name>-duration` is a deprecated alias until the next promotion to `main`. Stagger steps missing |
| Breakpoints and containers | Tailwind's stock breakpoints and container sizes, unchanged | Present as stock; no system token |
| Effects | glass surface (blur, tint, border) with fallbacks | Missing |

Rules for categories:

- **One scale per category, one name per value.** The duplicated motion tokens (`--pop-duration` and `--duration-pop`) collapse to one name with the other kept as a deprecated alias for one release.
- **System scales do not occupy Tailwind's stock names with different values.** A donor project's `--text-xs: 14px` would silently resize every existing `text-xs`. System steps either keep Tailwind's meaning or use their own names.
- **The smallest text step is 0.6875rem (11px).** No `3xs` at 0.625rem (10px).
- **Reduced motion is handled in the motion tokens.** Under `prefers-reduced-motion`, duration tokens collapse to near zero in one place, so no component needs its own guard for token-driven motion.
- **Colour contrast is a build gate.** Every role pair that is meant to be used together is audited at generation time and the build fails under 4.5:1 for text and 3:1 for control boundaries. A new role declares its pairs.

### Content size

Owner ruling 2026-12-26, org-wide: "the "New Chat" label font size is the standard content font size from now on--ORG WIDE. any thing bigger serves a prominant or heading purpose" (kb `protocols/design-system/protocol-standard-content-font-size-is-the-new-chat-label-size-org-wide`).

**The content size is `text-sm`** (`--text-sm`: 0.875rem, 14px at a 16px root; line height 1.25rem). It is Tailwind's stock step, which the system uses unchanged.

- Body text, control labels, field text, list rows, tab labels, messages and code use `text-sm`.
- A larger step is used only for a heading or for something meant to stand out.
- Weight and family are free: a label may be medium, code is `font-mono`. The size does not change.
- The ruling does not speak about smaller text. Until the owner rules on it, `text-xs` and `text-2xs` are kept to secondary metadata (a caption, a badge, a count), never body text or a control label.

Where the value comes from: the button in the published `@abmex/ui` 0.7.0-next.11 (`dist/components/conversations/ConversationsDrawer.js`) is a HeroUI `Button` with `size="sm"` and no size class of its own. `.button` in `@heroui/styles` 3.2.2 (`button.css:5`) applies `text-sm font-medium`, `.button--sm` sets no font size, and the shipped `dist/styles.css:126` defines `--text-sm: .875rem`. `@abmex/ai` renders the same label through the ui-v2 `Button`, whose `sm` size is also `text-sm`. The value was read from code, not measured in a browser.

Two places contradict the rule and are open defects:

- `text-body` (0.9375rem) is described as "Default UI and prose text", and `text-label` (0.75rem) as "button text at sm size" (`packages/themes/src/phosphor/build/build.py`, `TYPE_GROUPS`). Do not use either for content. No component of `ui-v2` or `ai` uses them outside the lab stories.
- `packages/themes/src/phosphor/tokens.json` lists other sizes for the same names (`body` 0.75rem, `label` 0.625rem) than the generator writes to the CSS.

Proposed check, not built: a ratchet rule `content-size` in `scripts/check-governance.mjs` that counts `text-xs`, `text-2xs`, `text-body`, `text-body-sm`, `text-label` and bracketed sizes in component source, with today's counts as the baseline and `abmex-exempt(content-size)` for metadata. A Storybook check completes it: in every story, each button, tab, radio, option and field has a computed font size equal to `--text-sm`, unless the story declares prominence. The components off the content size today are listed in [`docs/requirements/README.md`](../requirements/README.md#content-size).

### Units

Every length is `rem`, with 16px = 1rem, so computed values are unchanged at the browser's default 16px root and the whole system scales when a user enlarges the root font size (owner ruling 2026-12-07). This covers type sizes and line heights, spacing, radius, border and ring widths, tab geometry, shadow offsets and blurs, and distances in keyframes, in token sources, generators and built CSS, and every literal length in `@abmex/ui`. Native outputs (Swift) keep points: the generator multiplies rem by 16. Fluid sizing with `clamp()` is ruled for later and is not used.

**px exceptions.** A px length is allowed only when it is listed here; `tests/package-css.test.mjs` fails on any other px length in the built theme CSS (zero lengths aside) and on any literal px length in `@abmex/ui` source.

| Token or place | Value | Why it stays px |
|---|---|---|
| `--border-width` (`phosphor.tokens.css`) | `1px` | Hairline. In rem it would grow with the root font size and render as two device pixels on high-density screens. Components route hairlines through this token, never a literal `1px`. |

Measurements read at run time (such as an element's `scrollHeight`) are px by nature and are not lengths the system defines.

## 4. Themes: three independent axes

A theme is the combination of three choices. Each is set by its own attribute, and each changes its own set of properties.

| Axis | Attribute | Values | Owns |
|---|---|---|---|
| Family | `data-theme` | Phosphor when absent (the controller writes the identity `neutral` today, which has no CSS of its own), `cev`, `claude`, later families and runtime user themes | Identities, the role-to-identity mapping, fonts, base radius |
| Mode | `data-mode` | `dark`, `light` (preference may be `system`, resolved before paint) | Which value each role takes within the family |
| Style (reserved) | `data-style` | none yet; candidates are a glass and a high-contrast style | Surface treatment only: blur, border weight, shadow |

Rules:

- **`data-theme` means family. `data-mode` means mode.** Today `data-theme="dark"` is also accepted as a mode for Phosphor, the controller defaults to `data-mode`, the compatibility wrapper and the pre-paint script default to `class`. All three converge on the table above (decision D4). `.dark`, `.light` and `data-theme="dark|light"` remain as deprecated aliases until the next promotion to `main`.
- **Axes do not write each other's properties.** A mode rule never sets a property the style axis owns. One donor library has exactly this fault: its light and dark rules override its glass and brutal styles because both set the same properties at equal specificity. The property sets must be disjoint; the check for this is listed as planned in [ENFORCEMENT.md](ENFORCEMENT.md).
- **Scopes nest.** Any element can carry the attributes and its subtree re-resolves, so a light panel can sit in a dark page.
- **Switching is an attribute change.** No re-render and no remount; component output does not depend on the theme. [CF-31]
- **The pre-paint script and the controller agree.** The inline script that prevents a flash writes the same attributes the controller writes, including the family.
- **Every family defines every role.** A family that omits a role fails the build. A new family is a class 2 change, passes the same contrast gate, and has a theme demo in which every role and every colour of the family does a real job (`scripts/theme_demo.py --check`, part of `pnpm check`; kb `protocols/design-system/protocol-theme-demo`).
- **Runtime user themes** are a family whose values are injected at run time. They use the same role names and the same selectors as built-in families, including `data-mode`. The second palette generator in `@abmex/ui` (`themePalette.ts`) converges on the same family vocabulary as the build-time generator; today its selectors omit `data-mode`.
- **Persistence belongs to the consumer.** The controller accepts a storage key or a storage object; the system ships no default key.
- **Theme toggles show three states** when the preference can be `system`.
- **Animated mode changes are opt-in** and never run under reduced motion; a mode change is announced to assistive technology.

## 5. Format and build

- **Colour** is generated from OKLCH values by the Python generator in `packages/themes/src/phosphor/build/`, which also enforces identity uniqueness, cross-family stability and contrast. It stays the source of truth for colour (decision D3).
- **Everything else** is authored in the Design Tokens Community Group (DTCG) format, version 2025.10, like the existing `motion.tokens.json`: `$type`, `$value`, `$description`, `$deprecated`. New categories from section 3 are added as DTCG files and compiled to CSS, TypeScript and Swift by the existing `generate-platforms.mjs`.
- **A DTCG export of the full token set** is emitted for design tools and other consumers.
- **A file that claims DTCG is validated as DTCG.** One donor project declares the 2025.10 format and uses string colours that the format does not allow.
- **Outputs per platform:** CSS custom properties, the Tailwind theme file (`@theme inline`, Tailwind v4, `phosphor.tailwind.css`), the React Aria layer (`react-aria.tailwind.css`: the `tailwindcss-react-aria-components` plugin unprefixed, `tw-animate-css` and their motion keys; a separate entry so `@abmex/ui`'s compiled CSS does not change), TypeScript constants, Swift. Both Tailwind files are generated by `build.py`. One Tailwind theme file serves every family: families overlay the same role names under `data-theme`, so `bg-surface` resolves to CEV's surface inside `[data-theme="cev"]`; `test_build.py` fails if a CEV role has no utility. The web and Swift outputs come from the same sources and contain the same categories.
- **Vendor adapters** (HeroUI, shadcn, MUI) map vendor variables onto roles. They add no values of their own.

State of the ecosystem, checked 2026-12-03: DTCG 2025.10 (published 2025-10-28) is still the latest stable report. Style Dictionary's own documentation says 2025.10 "does not have full support yet". Terrazzo 2.x documents resolver and theming support. That is why no new build tool is adopted now.

## 6. Token lifecycle

| Step | What happens |
|---|---|
| Add | Class 1 if the category exists, class 2 for a new category. The name follows section 2; the pairs it is used with are declared for the contrast gate. |
| Deprecate | `$deprecated` with the replacement's name; the old custom property stays as an alias; lint warns on use. |
| Remove | At the next promotion to `main`, after one release with the deprecation; lint errors on use. Class 3. |
| Rename | A deprecate of the old name plus an add of the new one. Never a silent rename: removing the `--ph-*` prefix without aliases left about 50 dead references in one consumer. |

## 7. Rules for apps

- Use role tokens and their Tailwind utilities. No palette utilities, no literal values, no arbitrary-value brackets.
- App tokens (for example a document measure in an editor) are defined in the app, named with the app's prefix, and alias system tokens wherever a system token exists.
- An app never redefines a system token. To look different, select or propose a family.
- When an app needs a value the system lacks, the token is proposed here; the app token is the stopgap and carries a link to the proposal.

## Sources

- [DTCG technical reports](https://www.designtokens.org/technical-reports/) and [format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- [Style Dictionary DTCG page](https://github.com/style-dictionary/style-dictionary/blob/main/docs/src/content/docs/info/DTCG.mdx) (via Context7)
- [Terrazzo documentation](https://terrazzo.app/docs/)
- [Supernova audit of DTCG adoption in 15 public design systems, 2026-10-19](https://www.supernova.io/blog/dtcg-design-tokens-adoption)
