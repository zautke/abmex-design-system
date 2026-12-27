# RecordBlock

**State 3: build.** New compound in `@abmex/ui-v2`. Source of truth: this requirement; owner ruling 2026-10-10 on generic debug surfaces. Gaps: 7.

## Purpose

Shows one record of any system as a hierarchy: what it is, its facts, what it reports, and the raw objects behind it.

## Consumer use

merlyn-otel's Raw view shows each stored record as one block, and its Error Handling tab each error. merlyn-otel supplies labels, data and renderers; the component contains no telemetry or AI vocabulary.

## Required props and behaviour

Parts by dot notation. The program plan's names `RecordHeader`, `RecordMetadata`, `RecordReport` and `RecordPayload` become these parts, because `STYLEGUIDE.md` section 3 forbids flat part exports.

| Part | Holds |
|---|---|
| `RecordBlock` | The frame. `expanded`, `defaultExpanded`, `onExpandedChange`; `tone` for a record that reports a failure |
| `RecordBlock.Header` | Title, one-line meaning, a formatted time with a second form on hover and focus, badges, actions. Always visible; carries the expand control |
| `RecordBlock.Metadata` | Label and value pairs. Values may be nodes; each pair may have a help text |
| `RecordBlock.Report` | A titled section with the consumer's content |
| `RecordBlock.Payload` | A titled section for a raw object: title, size, checksum, actions, and children. The consumer passes a `CodeBlock` as the child, so this component does not load a highlighter |

- Every part is optional except the header, and the order is the consumer's.
- Times, numbers and labels arrive formatted. The component has no time zone.
- Collapsing unmounts nothing by default inside a windowed list unless the consumer asks for it.

## Responsiveness (container width)

| Width | Requirement |
|---|---|
| 320 px | Metadata is one column, label above value. The header wraps: title first, then time and badges |
| 480 px | Metadata: label beside value |
| 768, 1280 px | Metadata may use two columns of pairs; payloads keep the full width |

The layout follows the block's own width, not the window: in a split view the window is wide and the block is narrow.

## Accessibility

- Title is a heading whose level the consumer sets.
- Metadata is a description list (`dl`, `dt`, `dd`).
- The expand control has `aria-expanded` and names the record.
- The second time form is reachable by keyboard, not only by pointer.
- Tone has a text or a mark, not only a colour.

## Content font

Title, meaning, labels, values: `text-sm`. A monospaced value keeps the size and changes the family.

## Audit

- Not in `@abmex/ui-v2` or `@abmex/ai`.
- Nearest: the row markup inside `TransportLogPanel.tsx:136-149` (`@abmex/ai`), and v1's `JsonInspectorRow` (`packages/ui/src/components/chat/JsonInspectorRow.tsx:17-31`, frozen). Both are a caption over a `pre` with `JSON.stringify`, at `text-2xs`, with no metadata, sections or expanding. `JsonInspectorRow` was not carried into ui-v2.
- Reusable parts in ui-v2: `Disclosure` (expand behaviour), `Heading`, `Tooltip`, `CopyButton`, `CodeBlock`.

### Responsiveness findings

Nothing to audit. The two nearest rows have no fixed width; the caption row does not wrap.

## Gaps

1. G1: root with expand state and tone. 2. G2: Header. 3. G3: Metadata. 4. G4: Report. 5. G5: Payload. 6. G6: layout by container width. 7. G7: time with a second form.

## Change list

1. Class 2 proposal and manifest first.
2. Compose from the parts named above.
3. The root is a query container (`@container`); the breakpoints are Tailwind's stock container sizes.
4. Two compositions in stories, neither from the consumer's domain: a request record with two payloads, and an error with a cause chain.
