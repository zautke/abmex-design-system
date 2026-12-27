# @abmex/ai

Durable persistence for AI chat clients: a per-origin append-only event log, folded on read, replicated one-way to a WAL-acked local gateway and optionally forwarded upstream.

Design: ADR-008 (kb `projects/merlyn/adr/adr-008-…`), plan `projects/merlyn/plans/merlyn-persistence-tabula-rasa-plan-v1-2026-10-20`.

| Entry | Runtime | What |
|---|---|---|
| `@abmex/ai` | any | event catalogue (valibot), `makeEvent`/`validateEvent`, canonical hashing, config schemas + `parseConfig`, `TurnFolder`/`foldTurn` (pure stream → events) |
| `@abmex/ai/client` | browser | IndexedDB log (`idb`, strict durability), fold-on-read, `subscribe`, `sweepInterrupted`, `push` to the gateway — step S2 |
| `@abmex/ai/react` | browser + React 19 | `useConversation`, `useKv`, `usePending` — step S2 |
| `@abmex/ai/gateway` | Node ≥ 22 | Hono `/v1/events`, `/v1/digest`, `/v1/health`; SQLite (better-sqlite3) and Postgres stores; upstream forwarder; CLI — step S2 |

Semantics in one line: an event is **pending** once its strict IndexedDB transaction commits and **saved** once the gateway appends it to its fsynced WAL and acks `(origin, seq)`. The UI never blocks or reverts.

## Components (`@abmex/ai/components`)

The AI-domain components (chat, composer, conversations, settings, status) and their hooks, built on
`@abmex/ui-v2` parts and styled with `@abmex/themes` role tokens. React and `react-dom` 19 are peers.

```tsx
import { PromptComposer, MessageList, ModelPicker } from '@abmex/ai/components';
```

Install the three packages side by side. Package managers that do not hoist (pnpm) keep `@abmex/ui-v2`
and `@abmex/themes` out of your top-level `node_modules` when only `@abmex/ai` is added, and the CSS
below needs both there:

```sh
pnpm add @abmex/ai @abmex/ui-v2 @abmex/themes react react-dom
```

pnpm 11 holds back any version younger than one day (`minimumReleaseAge`, default 1440 minutes), so
without an exemption a fresh install resolves the previous ABMEX release. To take ABMEX releases the
day they ship, exempt the scope in your `pnpm-workspace.yaml`:

```yaml
minimumReleaseAgeExclude:
  - '@abmex/*'
```

The components carry Tailwind classes, so the consumer's Tailwind build has to load the theme and
scan this package as well as `@abmex/ui-v2`; without the `@source` lines, classes used only here
produce no CSS:

```css
@import 'tailwindcss';
@import '@abmex/themes/phosphor/phosphor.tailwind.css';   /* tokens, role colours, animations */
@import '@abmex/themes/phosphor/react-aria.tailwind.css'; /* React Aria state variants */
@source '../node_modules/@abmex/ui-v2/dist';
@source '../node_modules/@abmex/ai/dist/components';
```

Paths are relative to the CSS file. This setup was checked against the published `@abmex/ai@0.0.2`,
`@abmex/ui-v2@0.0.26` and `@abmex/themes@0.0.26` in a fresh pnpm project with `@tailwindcss/cli`.

The v1 `MerlynUIProvider` is `AdapterProvider` here (readers `useRuntimeAdapters` and
`useRuntimeAdaptersOptional`); the v1 components stay in `@abmex/ui`, frozen.
