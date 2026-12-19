import preview from '@abmex/storybook/preview';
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
