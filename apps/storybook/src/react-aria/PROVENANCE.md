# Provenance: React Aria starter kits

Two of Adobe's official Storybook starter kits, vendored on 2026-12-07 from
https://react-aria.adobe.com/getting-started ("Storybook starter kits").

| Folder | Kit | Archive | Kit dependencies (its `package.json`) |
|---|---|---|---|
| `components/` | Vanilla CSS | https://react-aria.adobe.com/react-aria-starter.944367b88.zip | `react-aria-components` ^1.23.0, `lucide-react` ^0.517.0, `clsx` ^2.1.1, Storybook ^9.0.18 |
| `hooks/` | Vanilla CSS (Hooks) | https://react-aria.adobe.com/react-aria-hooks-starter.944367b88.zip | as above plus `react-aria` ^3.54.0, `react-stately` ^3.52.0, `@internationalized/date` ^3.12.4 |

The Tailwind CSS kit was not taken: the system styles the kits through tokens.

What was copied: each kit's `src/` (components and CSS), `stories/` and `LICENSE`
(Apache License 2.0), unchanged. Not copied: the kits' Storybook 9 webpack
configuration, yarn files and lockfiles.

The stories ship in CSF 3 and stay that way. Their sidebar titles come from the
`titlePrefix` of their stories entry in `.storybook/main.ts`
(`React Aria/Components`, `React Aria/Hooks`), so no vendored file is edited.
Their CSS is placed in a cascade layer and its `prefers-color-scheme: dark`
queries are neutralised by a build-time transform in `.storybook/main.ts`; the
colours, radii and fonts come from `../abmex-skin.css`.

Versions resolved here are exact: `react-aria-components` 1.23.0,
`react-aria` 3.54.0, `react-stately` 3.52.0, `@internationalized/date` 3.12.4,
`lucide-react` 0.575.0 (the version `@abmex/ui` already uses).

To refresh: download the archives again into an empty folder, read `LICENSE`
and `package.json`, replace `src/` and `stories/`, update this file.
