// MarkdownRenderer: a compound with no RAC counterpart: GitHub-flavoured
// Markdown (react-markdown 10.1.0 + remark-gfm 4.0.1) rendered with ABMEX
// components: fenced code is the ABMEX CodeBlock, headings are the ABMEX
// Heading, links are the ABMEX Link. Plain elements (paragraphs, lists,
// tables, inline code, quotes) are styled from the root recipe by descendant
// selectors, so `unstyled` drops them in one place and the markup stays the
// HTML react-markdown emits. Its dependencies are reachable only through this
// component's own subpath, `@abmex/ui-v2/MarkdownRenderer`.
//
// Seams (no app plumbing in the component): `renderLink` renders a link
// scheme the host owns; `allowedUrlSchemes` lets such a scheme through
// react-markdown's URL sanitiser; `components` overrides any element
// renderer (react-markdown's own API, passed through).
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { Heading, type HeadingProps } from '../Heading/Heading';
import { Link } from '../Link/Link';

/** MarkdownRenderer's look as a recipe (OD-1): the root plus the plain elements under it. */
export const markdownRendererVariants = tv({
  base: [
    'min-w-0 max-w-full overflow-x-hidden break-words text-sm leading-relaxed text-fg',
    '[&_p]:my-2 [&_p]:whitespace-pre-wrap [&_p:first-child]:mt-0 [&_p:last-child]:mb-0',
    '[&_ul]:my-2 [&_ul]:list-inside [&_ul]:list-disc [&_ol]:my-2 [&_ol]:list-inside [&_ol]:list-decimal [&_li]:my-1',
    '[&_blockquote]:my-2 [&_blockquote]:border-s-2 [&_blockquote]:border-border-strong [&_blockquote]:ps-3 [&_blockquote]:text-fg-muted',
    '[&_:not(pre)>code]:rounded-base [&_:not(pre)>code]:bg-surface-2 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em] [&_:not(pre)>code]:text-success-soft-fg',
    '[&_table]:my-2 [&_table]:w-full [&_table]:border-collapse [&_table]:text-start',
    '[&_th]:text-start [&_th]:border-b-2 [&_th]:border-border [&_th]:px-3 [&_th]:py-2 [&_th]:font-semibold [&_td]:border-b [&_td]:border-border [&_td]:px-3 [&_td]:py-2',
    '[&_hr]:my-4 [&_hr]:border-border',
  ],
});

export type MarkdownRendererOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { MarkdownRenderer?: MarkdownRendererOwnProps }
}

export interface MarkdownRendererProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'content'>, MarkdownRendererOwnProps {
  /**
   * Classes added after the identity class `abmex-MarkdownRenderer` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-MarkdownRenderer'
   */
  className?: string;
  /** The Markdown source. */
  content: string;
  ref?: Ref<HTMLDivElement>;
  /** Render a link yourself (a host-owned scheme, a deep link); return `null` for the default ABMEX Link. */
  renderLink?: (props: { href?: string; children: ReactNode }) => ReactNode | null;
  /** Extra URL schemes, with the colon (`'vfs:'`), passed through react-markdown's sanitiser so `renderLink` sees them. */
  allowedUrlSchemes?: readonly string[];
  /** react-markdown element renderers, merged over ABMEX's. */
  components?: Components;
}

const HEADING_SIZE: Record<number, HeadingProps['size']> = { 1: 'lg', 2: 'md', 3: 'sm', 4: 'sm', 5: 'sm', 6: 'sm' };

export function MarkdownRenderer(input: MarkdownRendererProps) {
  const { content, renderLink, allowedUrlSchemes = [], components, unstyled, className, ...props } = useDefaults('MarkdownRenderer', input);
  const heading = (level: number): Components['h1'] =>
    function MarkdownHeading({ node: _node, ...rest }) {
      return <Heading level={level} size={HEADING_SIZE[level]} unstyled={unstyled} className={unstyled ? undefined : 'my-2 font-semibold'} {...rest} />;
    };
  const own: Components = {
    // CodeBlock supplies its own container; react-markdown's <pre> would double-wrap it.
    pre: ({ children }) => <>{children}</>,
    code({ node: _node, children, className: codeClassName, ...rest }) {
      const language = /language-([\w-]+)/.exec(codeClassName ?? '')?.[1];
      const text = String(children);
      if (!language && !text.includes('\n')) return <code className={codeClassName} {...rest}>{children}</code>;
      return <CodeBlock language={language} value={text.replace(/\n$/, '')} unstyled={unstyled} />;
    },
    a({ node: _node, href, children }) {
      const custom = renderLink?.({ href, children });
      if (custom != null) return <>{custom}</>;
      return <Link href={href} target="_blank" rel="noreferrer" unstyled={unstyled}>{children}</Link>;
    },
    h1: heading(1),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    h5: heading(5),
    h6: heading(6),
    // A GFM task-list box has no label of its own (axe "label"); name it by its state, the item text follows it.
    // English by default; `components.input` replaces it for another language.
    input: ({ node: _node, ...rest }) =>
      rest.type === 'checkbox' ? <input {...rest} aria-label={rest.checked ? 'Done' : 'To do'} /> : <input {...rest} />,
    table: ({ node: _node, ...rest }) => (
      <div className="max-w-full overflow-x-auto">
        <table {...rest} />
      </div>
    ),
  };
  return (
    <div data-slot="markdown-renderer" {...props} className={cn('abmex-MarkdownRenderer', !unstyled && markdownRendererVariants(), className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => (allowedUrlSchemes.some((scheme) => url.startsWith(scheme)) ? url : defaultUrlTransform(url))}
        components={{ ...own, ...components }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
