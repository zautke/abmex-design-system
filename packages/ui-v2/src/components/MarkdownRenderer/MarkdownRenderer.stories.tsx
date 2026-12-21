import preview from '@abmex/storybook/preview';
import { MermaidDiagram } from '../MermaidDiagram/MermaidDiagram';
import { MarkdownRenderer } from './MarkdownRenderer';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/MarkdownRenderer',
  component: MarkdownRenderer,
  args: {
    content: [
      '## Release 0.16',
      '',
      'The **ui-v2** package now ships `CodeBlock` and `MarkdownRenderer`. See [the contract](https://example.com/contract).',
      '',
      '```tsx',
      "import { MarkdownRenderer } from '@abmex/ui-v2/MarkdownRenderer';",
      '',
      'export const Notes = ({ text }: { text: string }) => <MarkdownRenderer content={text} />;',
      '```',
      '',
      '| Component | Subpath |',
      '|---|---|',
      '| CodeBlock | `@abmex/ui-v2/CodeBlock` |',
      '| MarkdownRenderer | `@abmex/ui-v2/MarkdownRenderer` |',
      '',
      '> Heavy dependencies load only through their own subpath.',
      '',
      '- [x] Code highlighting with theme tokens',
      '- [ ] Math',
    ].join('\n'),
    unstyled: false,
  },
  argTypes: {
    content: { control: 'text' },
    renderLink: { control: false },
    components: { control: false },
    allowedUrlSchemes: { control: false },
    linkRel: { control: 'text' },
    codeBlockProps: { control: 'object' },
    fences: { control: false },
    remarkPlugins: { control: false },
    rehypePlugins: { control: false },
  },
});

/** GitHub-flavoured Markdown: headings, inline and fenced code, links, a table, a quote and a task list. */
export const Default = meta.story({});

/** A host-owned link scheme through the two seams: `allowedUrlSchemes` lets it past the sanitiser, `renderLink` renders it. */
export const HostLinks = meta.story({
  args: {
    content: 'Open [the saved notes](vfs:/notes/today.md) or [the website](https://example.com).',
    allowedUrlSchemes: ['vfs:'],
    renderLink: ({ href, children }) =>
      href?.startsWith('vfs:') ? <a href={href} onClick={(event) => event.preventDefault()} style={{ color: 'var(--primary)' }}>{children}</a> : null,
  },
});

const fences = { mermaid: MermaidDiagram };

/** A `mermaid` fence drawn by MermaidDiagram; other languages stay a CodeBlock. */
export const DiagramFence = meta.story({
  args: { content: '```mermaid\nflowchart LR\n  Draft --> Review --> Merged\n```\n\n```sh\npnpm build\n```', fences },
});

const untrustedCode = { copyVisibility: 'always', wrap: false } as const;

/** Text from others: links that pass no endorsement, and options for every code block. */
export const UntrustedText = meta.story({
  args: { content: 'See [the source](https://example.com).\n\n```sh\npnpm --filter @abmex/ui-v2 exec vitest run --reporter=verbose src/components/MarkdownRenderer\n```', linkRel: 'noopener noreferrer nofollow', codeBlockProps: untrustedCode },
});
