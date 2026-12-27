# The `CEV` prefix

Ruled by the owner on 2026-12-21, during the shared-search work (pull request #64). This is a class-3 ruling: it makes an exception to a rule of the styleguide.

## Decision

Components and hooks imported from claude-export-viewer carry the prefix `CEV`, so a reader knows where they came from: `CEVSearch`, `useCEVSearch`. Their parts follow (`data-slot="cev-search"`, class `abmex-CEVSearch`).

## What it overrides

[`STYLEGUIDE.md`](../governance/STYLEGUIDE.md) section 2 says a component is named for what it is, never for where it is used or who uses it. That rule stands for everything else. The prefix names a donor, not a consumer: a `CEV` component is generic, takes its data through props and is used by other applications (chatgpt-index uses `CEVSearch`).

## Scope

- Applies to new components and hooks whose donor is claude-export-viewer.
- Does not rename anything already published. Primitives a `CEV` component needs and the system lacks get a plain name (`InlineAlert`).
- Dropping the prefix later is a rename of a published name: another class-3 change, with a deprecation step.

## Affected consumers

claude-export-viewer and chatgpt-index, from `@abmex/ui-v2` 0.0.32.
