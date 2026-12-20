# Provenance: React Aria starter kits

Two of Adobe's official Storybook starter kits, vendored on 2026-12-07 from
https://react-aria.adobe.com/getting-started ("Storybook starter kits").

| Folder | Kit | Archive | Kit dependencies (its `package.json`) |
|---|---|---|---|
| `components/` | Vanilla CSS | https://react-aria.adobe.com/react-aria-starter.944367b88.zip | `react-aria-components` ^1.23.0, `lucide-react` ^0.517.0, `clsx` ^2.1.1, Storybook ^9.0.18 |
| `hooks/` | Vanilla CSS (Hooks) | https://react-aria.adobe.com/react-aria-hooks-starter.944367b88.zip | as above plus `react-aria` ^3.54.0, `react-stately` ^3.52.0, `@internationalized/date` ^3.12.4 |

The Tailwind CSS kit was not taken: the system styles the kits through tokens.

What was copied: each kit's `src/` (components and CSS), `stories/` and `LICENSE`
(Apache License 2.0), unchanged except for the local patches listed below. Not copied: the kits' Storybook 9 webpack
configuration, yarn files and lockfiles.

The stories ship in CSF 3 and stay that way. Their sidebar titles come from the
`titlePrefix` of their stories entry in `.storybook/main.ts`
(`React Aria/Components`, `React Aria/Hooks`), so no title line is edited.
Their CSS is placed in a cascade layer and its `prefers-color-scheme: dark`
queries are neutralised by a build-time transform in `.storybook/main.ts`; the
colours, radii and fonts come from `../abmex-skin.css`.

The same transform rewrites every `px` length in the kit's CSS as `rem`
(16px = 1rem, so values compute the same at a 16px root and scale with the
root font size, like the system's tokens; since 2026-12-08). The build fails if
a `px` length survives. The kit's TypeScript is not rewritten: four inline
checkerboard sizes (`16px 16px` in `ColorSlider.tsx` and `ColorSwatch.tsx` of
both kits) and a few story literals (`Tree`, `GridList`, `Sheet` snap points)
stay as Adobe wrote them, because a text rewrite of vendored JavaScript could
change values that components read at run time.

Versions resolved here are exact: `react-aria-components` 1.23.0,
`react-aria` 3.54.0, `react-stately` 3.52.0, `@internationalized/date` 3.12.4,
`lucide-react` 0.575.0 (the version `@abmex/ui` already uses).

To refresh: download the archives again into an empty folder, read `LICENSE`
and `package.json`, replace `src/` and `stories/`, update this file.

## Local patches

Defects found in review and reproduced here. Re-apply them after a refresh unless
the new kit fixes them.

| File | Defect | Patch | Date |
|---|---|---|---|
| `components/stories/CommandPalette.stories.tsx` | The story passes neither `isOpen` nor `onOpenChange`, which the component requires; its document-level key handler then calls the missing callback, so Escape or Ctrl+J (Cmd+J on macOS) anywhere on the page throws `TypeError` (reproduced: 2 page errors) | The story owns `isOpen` state and passes `isOpen` and `onOpenChange`; the trigger button opens it with `onPress` instead of `DialogTrigger` | 2026-12-07 |
| `components/src/InputGroup.tsx` | `aria-labelledby` always points at the generated label id, even when no `label` is rendered (dangling reference), and it replaces a caller's `aria-labelledby` (reproduced by server render) | `aria-labelledby={props.label ? id : props['aria-labelledby']}` | 2026-12-07 |

## Code panel (no file edited)

The kit's stories show their code in Storybook's Code panel like every other
story. React Aria's and React Stately's published builds name their functions
like `$f2ff…$export$…`, so a snippet would read `<$f2ff…>`; `.storybook/preview.tsx`
gives every `react-aria-components` and `react-stately` export its public name
as `displayName`, in Storybook only, and `.storybook/main.ts` keeps function
names in the static build. No kit file is changed (2026-12-09).
