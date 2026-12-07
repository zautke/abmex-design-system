import preview from '@abmex/storybook/preview';
import { MarkdownRenderer } from './MarkdownRenderer';

const sample = `# Release plan

The plan has **three** steps and one open question. See the [project notes](https://example.com/notes) for detail.

## Steps

1. Read \`notes.md\`
2. Draft the summary
3. Check it against the notes

- [x] Owners named
- [ ] Dates agreed

## Owners

| Area | Owner | Due |
| --- | --- | --- |
| Docs | Writer A | 2 days |
| Build | Engineer B | 4 days |

\`\`\`ts
export const steps = ['read', 'draft', 'check'] as const;
\`\`\`

> Open question: who signs off the final draft?
`;

const meta = preview.meta({
  title: 'ABMEX/Components/MarkdownRenderer',
  component: MarkdownRenderer,
  args: { content: sample },
  argTypes: { content: { control: 'text' } },
  decorators: [Story => <div style={{ maxWidth: '40rem', color: 'var(--fg)' }}><Story /></div>],
});

export const Default = meta.story({});

export const PlainText = meta.story({ args: { content: 'A single paragraph with no formatting.' } });

export const InlineCode = meta.story({ args: { content: 'Run `pnpm build`, then open `dist/index.html`.' } });

export const CodeBlocks = meta.story({
  args: {
    content: '```json\n{ "name": "example-project", "private": true }\n```\n\n```bash\npnpm install\npnpm build\n```\n\n```\nNo language set.\n```',
  },
});

export const CustomLinks = meta.story({
  args: {
    content: 'Open [notes.md](note:notes.md) or read the [guide](https://example.com/guide).',
    allowedUrlSchemes: ['note:'],
    renderLink: ({ href, children }) =>
      href?.startsWith('note:') ? <button type="button" style={{ textDecoration: 'underline', color: 'var(--fg)' }}>{children} (local note)</button> : null,
  },
});

export const WideTable = meta.story({
  args: {
    content: `| ${Array.from({ length: 10 }, (_, i) => `Column ${i + 1}`).join(' | ')} |\n| ${Array.from({ length: 10 }, () => '---').join(' | ')} |\n| ${Array.from({ length: 10 }, (_, i) => `value ${i + 1}`).join(' | ')} |`,
  },
});

export const Empty = meta.story({ args: { content: '' } });
