# CodeBlock

**State 2: extend.** Package `@abmex/ui-v2` (`@abmex/ui-v2/CodeBlock`, `/light`). Source of truth named by the owner (2026-12-26): the code block of the blog project (blogg). Gaps: 9.

## Purpose

Shows code or structured data verbatim, highlighted from theme tokens, with a control bar.

## Consumer use

merlyn-otel renders every raw object in it: request bodies, response bodies, headers objects, error objects. Fenced code in `MarkdownRenderer` uses the same component.

## Required props and behaviour

| Need | Contract |
|---|---|
| Source | `value: string`, `language?: string` (both exist) |
| JSON pretty-printing | `format?: boolean`, default `false`. With `language="json"`, shows the value indented by two spaces. Invalid JSON is shown unchanged, never thrown on. The formatter changes **whitespace only**: `JSON.parse` followed by `JSON.stringify` is not acceptable, because it rounds integers above 2^53, drops duplicate keys and rewrites `1.0` and escapes, and this block is used as evidence |
| Word wrap | An icon toggle in the control bar. State triple `wrap`, `defaultWrap` (default `true`), `onWrapChange`. `wrapControl?: boolean` shows the toggle, default `false` so existing blocks do not change |
| Height cap | `maxHeight?: string` (a CSS length in rem). Taller content is clipped and scrolls; an expand control removes the cap. State triple `expanded`, `defaultExpanded`, `onExpandedChange`. The control is absent when the content fits |
| Copy | Copies `value` exactly as given, not the formatted rendering. Always visible (`copyVisibility="always"`) where touch users need it |
| Line numbers | `showLineNumbers` as state, with an optional toggle in the control bar (a blogg feature) |
| Title | An optional title or file name in the control bar, beside the language |
| Marked lines | Highlighted, inserted and deleted lines (blogg features) |
| Large values | Above a limit the text is shown unhighlighted. The limit is a prop, so a consumer can tune it. The default is set by measurement |

## Responsiveness (container width)

| Width | Requirement |
|---|---|
| 320 px | Control bar on one line; title and language truncate, controls never do. No horizontal page overflow with wrap on; with wrap off only the code scrolls |
| 480, 768, 1280 px | Same layout; the block fills its container |

## Accessibility

- Each control is a button with a name; toggles expose `aria-pressed` (wrap, line numbers) or `aria-expanded` (height).
- A box that scrolls, in either direction, is focusable and named.
- Copy success and failure are announced (see [CopyButton.md](CopyButton.md)).

## Content font

Code is content: `text-sm` with `font-mono`. The language label is secondary metadata.

## Audit

Paths are under `packages/ui-v2/src/components/CodeBlock/`.

- Has: `value`, `language`, `copyVisibility`, `wrap`, `showLineNumbers`, `languageAliases`, `highlighter` (`useCodeBlock.tsx:59-79`); header with language and copy (`:116-127`); token-only syntax colours (`prismTokens.ts`); keyboard focus for the sideways scroller (`:112-113`); a `/light` entry without the full Prism build.
- `wrap` is a plain prop (`:69`, `:103`): there is no control and no state.
- The header has two fixed parts, language and copy (`:117-126`). There is no place for another control.
- No height cap, no JSON formatting, no title, no marked lines, no size limit for highlighting.
- Text sizes: body `text-xs` (`:18`), language `text-2xs` (`:16`).
- Copy passes `value` unchanged (`:125`), as required.

### Compared with blogg

`/Volumes/FLOUNDER/dev/blogg/components/new/CodeSample.tsx` is a demonstration page section, not a component: it renders `MDXCodeBlock` from `@braisenly/ui/code-block` (line 2 and line 47). blogg's own files were extracted in blogg commit `6bdf22e`. The implementation is in `/Volumes/FLOUNDER/dev/donor-design-system/ui/src/components/code-block/` (commit `a899e70`), which `components/MDXComponents.tsx:7-13` imports.

| Point | blogg | ui-v2 today | Result |
|---|---|---|---|
| Highlighter | Prism, `CodeBlock.tsx:5` | Prism, replaceable | ui-v2 better |
| Colours | Fixed Solarized Dark and Night Owl; hex values in `PlaygroundActionPanel.tsx:29-46` | Theme tokens | ui-v2 better |
| Control bar | Icon buttons over the code at the top right, visible on hover only (`MDXSandpackBlock.tsx:89-97`) | Permanent header | Keep the header, take the icon buttons (G3) |
| Copy | Icon that changes to a check mark for 2 s (`PlaygroundActionPanel.tsx:99-142`) | Text button, 2 s | Take the icon look, through CopyButton |
| Line-number toggle | Yes (`:144-165`) | Prop only | G5 |
| Line numbers | Yes | Yes | Equal |
| Title | `.remark-code-title` (`blogg/css/prism.css:11-17`) | No | G6 |
| Highlighted, inserted, deleted lines | `.highlight-line`, `.code-line.inserted`, `.code-line.deleted` (`prism.css:28-38`) | No | G7 |
| Already-highlighted `pre` | `Pre.tsx` copies the rendered text | No | Recorded in `docs/governance/INTAKE.md` Wave 1 row 1; not needed by this consumer |
| Word wrap | None; long lines scroll | Wraps, or scrolls with `wrap={false}` | ui-v2 better; the toggle (G2) is new in both |
| JSON formatting | None | None | G1, new in both |
| Height | Fixed 400 px editor (`MDXSandpackBlock.tsx:161`) | None | G4, new in both |
| Text size | 0.9rem (`CodeBlock.tsx:32`) | `text-xs`, 0.75rem | G9 |
| Live playground, reload | Sandpack | No | A separate component: INTAKE Wave 2 row 3, `CodePlayground`. Not part of this requirement |

So three of the owner's four named needs (JSON formatting, wrap toggle, height cap) do not exist in blogg either. They are built here.

### Responsiveness findings

No fixed width. Root and body are `min-w-0 max-w-full` (`:14`, `:18`); wrap uses `overflow-wrap: anywhere` (`:97`). No container or viewport query. Finding: the header is `flex justify-between` without truncation (`:15`), so a long language name or title pushes the controls out at 320 px, where the root clips them (`overflow-hidden`).

## Gaps

1. G1: whitespace-only JSON formatting.
2. G2: wrap toggle and its state triple.
3. G3: a control bar that holds several icon controls, and accepts the consumer's own.
4. G4: height cap with expand; the vertical scroller is focusable.
5. G5: line-number toggle and state.
6. G6: title.
7. G7: highlighted, inserted and deleted lines, in role tokens and not by colour alone.
8. G8: a highlighting size limit, and header truncation at narrow widths.
9. G9: body on the content size (`text-sm`).

## Change list

1. Add the props above to `CodeBlockProps`; all defaults keep today's behaviour except G9.
2. Make `wrap` controllable without breaking `wrap={false}`.
3. Render the controls as `IconButton`/`ToggleButton` with glyphs from [Icon.md](Icon.md); add `slotProps.actions` for the consumer's own controls.
4. Write the formatter as one pure function in the component folder, with a test that covers a 20-digit integer, duplicate keys, `1.0`, escaped characters and invalid JSON.
5. Measure highlighting time against length, then set the default limit; record the figures in the pull request.
6. Change the body to `text-sm`. This is a visible change of default for every consumer: say so in the changelog.
7. Update manifest, tests and stories (each control, each width, both modes).
