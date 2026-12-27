import preview from '@abmex/storybook/preview';
import { PrismLight } from 'react-syntax-highlighter';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import { expect } from 'storybook/test';
import { MermaidDiagram } from '../MermaidDiagram/MermaidDiagram';
import { MarkdownRenderer as LightMarkdownRenderer } from './light';
import { MarkdownRenderer } from './MarkdownRenderer';

PrismLight.registerLanguage('tsx', tsx);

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

type Node = { type: string; tagName?: string; value?: string; children?: Node[] };
const visit = (node: Node, change: (node: Node) => void) => {
  change(node);
  node.children?.forEach((child) => visit(child, change));
};
/** A remark plugin works on the Markdown tree: this one fills `{version}` in the text. */
const remarkVersion = () => (tree: Node) => visit(tree, (node) => { if (node.type === 'text') node.value = node.value?.replaceAll('{version}', '0.0.33'); });
/** A rehype plugin works on the HTML tree: this one marks links. */
const rehypeLinkMark = () => (tree: Node) => visit(tree, (node) => { if (node.tagName === 'a') node.children?.push({ type: 'text', value: ' ↗' }); });
const remarkPlugins = [remarkVersion];
const rehypePlugins = [rehypeLinkMark];

/** `remarkPlugins` run after GitHub-flavoured Markdown, `rehypePlugins` on the HTML; math is `remark-math` with `rehype-katex`, installed by the app. */
export const Plugins = meta.story({
  args: { content: 'Release {version} is out. Read [the notes](https://example.com/notes).', remarkPlugins, rehypePlugins },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Release 0\.0\.33 is out/)).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'the notes ↗' })).toBeVisible();
  },
});

const lightCode = { highlighter: PrismLight };

/** `@abmex/ui-v2/MarkdownRenderer/light` bundles no highlighter; `codeBlockProps` supplies one. */
export const LightEntry = meta.story({ args: { codeBlockProps: lightCode }, render: (args) => <LightMarkdownRenderer {...args} /> });
