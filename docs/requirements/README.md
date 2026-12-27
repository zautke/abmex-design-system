# Component requirements

Owner rule, 2026-12-26: for every component a consumer imports, the requirement is written first; then the component is in one of three states. Audited on 2026-12-26 against `development` at `4efb056` (`@abmex/ui-v2` 0.0.39, `@abmex/ai` 0.0.5), by reading code. Nothing was built, run or measured. Statements marked UNVERIFIED need a browser.

| State | Meaning | What follows |
|---|---|---|
| 1 | `ui-v2` or `ai` fulfils the requirement fully | Use it |
| 2 | A suitable component exists and is incomplete | Extend it additively, release, then use it |
| 3 | None exists | Build, review, live demo, release, then use it |

`@abmex/ui` is frozen. What `ui-v2` needs from it is brought into `ui-v2`.

## Index

| Component | State | Package | Source of truth | Gaps |
|---|---|---|---|---|
| [CodeBlock](CodeBlock.md) | 2 | ui-v2 | blogg's code block, implemented in donor-design-system `ui/src/components/code-block/` | 9 |
| [Tabs](Tabs.md) | 2 | ui-v2 | mdeditor's tab bar, which is `packages/ui/src/components/tabs/` (v1) | 12 |
| [OutputSelector](OutputSelector.md) | 2 | ui-v2 (`ToggleButtonGroup`) | Requirement | 5 |
| [MessageList](MessageList.md), windowed chat container | 2 | ai, with a new hook in ui-v2 | Requirement, from the consumer's behaviour | 9 |
| [RecordList](RecordList.md), windowed record and log container | 3 | ui-v2 | Requirement | 9 |
| [RecordBlock](RecordBlock.md) with Header, Metadata, Report, Payload | 3 | ui-v2 | Requirement | 7 |
| [Split layout](SplitLayout.md) | 2 | ui-v2 (`LayoutContainer`) | Requirement | 3 |
| [ChatBubble](ChatBubble.md) | 2 | ai | Design system | 4 |
| [MarkdownRenderer](MarkdownRenderer.md) | 2 | ui-v2 | Design system | 3 |
| [Button](Button.md) | 2 | ui-v2 | Design system | 1 |
| [Select](Select.md) | 2 | ui-v2 | Design system | 2 |
| [PromptComposer](PromptComposer.md) | 2 | ai | Design system | 5 |
| [InlineAlert](InlineAlert.md) | 2 | ui-v2 | Design system | 2 |
| [Icon](Icon.md) and Glyph | 2 | ui-v2 | Design system | 1 |
| [CopyButton](CopyButton.md) | 2 | ui-v2 | Design system; blogg for the icon | 3 |
| [CEVSearch](CEVSearch.md) and `useCEVSearch` | 2 | ui-v2, search | Design system (requirement approved 2026-12-27, shipped in 0.0.44) | see file |

No component is in state 1.

## Order of work

1. Icon, Button, CopyButton: the others use them.
2. CodeBlock, Tabs (G1 to G5), OutputSelector, split layout.
3. `useWindowedRows`, then MessageList and RecordList.
4. RecordBlock.
5. ChatBubble, MarkdownRenderer, Select, PromptComposer, InlineAlert; Tabs G6 to G12.

State 3 components, the new hook and any new dependency are class 2 changes and need the owner's approval of a proposal (`docs/governance/GOVERNANCE.md`).

## Rules for every file here

- Widths of 320, 480, 768 and 1280 px are widths of the **container**, because a side panel is narrow in a wide window. Neither package has a container or viewport query in a component today, so what adapts does so by flexible layout.
- Changes are additive: a new prop defaults to today's behaviour. The exceptions are the content size and the repairs named in the files.
- Stories in the same pull request, the Storybook step, review, publish. Consumers take published versions only.
- A consumer's temporary components never enter the system.

## Content size

The rule is in [`TOKENS.md`](../governance/TOKENS.md#content-size): content and control labels are `text-sm`. Of the components above, these have default text off it:

| Component | Text | Today | Where |
|---|---|---|---|
| CodeBlock | code | `text-xs` | `useCodeBlock.tsx:18` |
| CodeBlock | language label (metadata) | `text-2xs` | `useCodeBlock.tsx:16` |
| MarkdownRenderer | inline code | 0.85em | `useMarkdownRenderer.tsx:20` |
| MessageList | resume label | `text-xs` | `MessageList.tsx:131` |
| ChatBubble | error text | `text-xs` | `ChatBubble.tsx:56` |
| TransportLogPanel | title, buttons, empty text | `text-xs` | `TransportLogPanel.tsx:78,107,115,125` |
| TransportLogPanel | payload | `text-2xs` | `TransportLogPanel.tsx:145` |

On the content size: Tabs, ToggleButton, Button `sm` and `md`, Select, PromptComposer, InlineAlert, CopyButton. Icon and LayoutContainer have no text. `MessageViewToggle` sets `text-xs` on its group (`MessageViewToggle.tsx:34`), but its buttons set `text-sm` themselves. v1's Tabs use `text-xs` in compact density and a 0.625rem chip; neither is carried over.

## Leak check

2026-12-26: no temporary merlyn-otel component is in this repository. `git grep` for the program's name, its component names (`WindowedChat`, `WindowedRaw`, `RawEntryView`, `InFlight`, `ErrorSurfaces`, `ReportingBoundary`, `Announcer`), its hook (`useWindowing`) and its class names on `origin/development` found only an unrelated variable, `inflight`, in `packages/ai/src/client/client.ts:46-51`. The program's name, `WindowedChat`, `WindowedRaw`, `useWindowing` and `ErrorSurfaces` are absent from `feat/theme-claude` and `feat/ui-v2-sidebar`. `git log -S` over `packages` and `apps` on all remote branches found no commit that ever added `WindowedChat`, `WindowedRaw`, `useWindowing`, `ErrorSurfaces` or `RawEntryView`.
