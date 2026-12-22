// The MarkdownRenderer implementation, shared by its two entries. The CodeBlock it
// renders fenced code with is an argument, so `@abmex/ui-v2/MarkdownRenderer/light`
// can use the CodeBlock that bundles no highlighter.
import { useMemo, type ComponentType, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import ReactMarkdown, { defaultUrlTransform, type Components, type Options } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import type { CodeBlockProps } from '../CodeBlock/useCodeBlock';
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

/** What a `fences` component receives. */
export interface MarkdownFenceProps {
  /** The fence's text, without the trailing newline. */
  value: string;
  /** The fence's language, as written. */
  language: string;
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
  /** remark plugins, run after `remark-gfm` (`remark-math`, for example). */
  remarkPlugins?: Options['remarkPlugins'];
  /** rehype plugins (`rehype-katex`, for example). */
  rehypePlugins?: Options['rehypePlugins'];
  /**
   * Components for fenced code by language, `{ mermaid: MermaidDiagram }`; other languages stay a CodeBlock.
   * Keep the object stable between renders (module scope or `useMemo`), or its components remount.
   */
  fences?: Readonly<Record<string, ComponentType<MarkdownFenceProps>>>;
  /** Props for every CodeBlock rendered from a fence. Keep the object stable between renders. */
  codeBlockProps?: Omit<CodeBlockProps, 'value' | 'language' | 'ref'>;
  /** The `rel` of links the renderer makes; add `nofollow` for text you do not trust. @default 'noreferrer' */
  linkRel?: string;
}

const HEADING_SIZE: Record<number, HeadingProps['size']> = { 1: 'lg', 2: 'md', 3: 'sm', 4: 'sm', 5: 'sm', 6: 'sm' };

const markdownComponents = (
  CodeBlock: ComponentType<CodeBlockProps>,
  { renderLink, fences, codeBlockProps, linkRel, unstyled }: Pick<MarkdownRendererProps, 'renderLink' | 'fences' | 'codeBlockProps' | 'linkRel' | 'unstyled'>,
): Components => {
  const heading = (level: number): Components['h1'] =>
    function MarkdownHeading({ node: _node, ...rest }) {
      return <Heading level={level} size={HEADING_SIZE[level]} unstyled={unstyled} className={unstyled ? undefined : 'my-2 font-semibold'} {...rest} />;
    };
  return {
    // CodeBlock supplies its own container; react-markdown's <pre> would double-wrap it.
    pre: ({ children }) => <>{children}</>,
    code({ node: _node, children, className: codeClassName, ...rest }) {
      const language = /language-(\S+)/.exec(codeClassName ?? '')?.[1];
      const text = String(children);
      if (!language && !text.includes('\n')) return <code className={codeClassName} {...rest}>{children}</code>;
      const value = text.replace(/\n$/, '');
      const Fence = language && fences && Object.hasOwn(fences, language) ? fences[language] : undefined;
      if (Fence) return <Fence value={value} language={language!} />;
      return <CodeBlock unstyled={unstyled} {...codeBlockProps} language={language} value={value} />;
    },
    a({ node: _node, href, children }) {
      const custom = renderLink?.({ href, children });
      if (custom != null) return <>{custom}</>;
      return <Link href={href} target="_blank" rel={linkRel} unstyled={unstyled}>{children}</Link>;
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
};

/** Renders a MarkdownRenderer whose fenced code is `CodeBlock`. */
export function useMarkdownRenderer(input: MarkdownRendererProps, CodeBlock: ComponentType<CodeBlockProps>) {
  const {
    content, renderLink, allowedUrlSchemes = [], components, remarkPlugins, rehypePlugins, fences, codeBlockProps, linkRel = 'noreferrer', unstyled, className, ...props
  } = useDefaults('MarkdownRenderer', input);
  // Each renderer is a component type: a new one per render would remount every code block and diagram.
  const own = useMemo(
    () => markdownComponents(CodeBlock, { renderLink, fences, codeBlockProps, linkRel, unstyled }),
    [CodeBlock, renderLink, fences, codeBlockProps, linkRel, unstyled],
  );
  return (
    <div data-slot="markdown-renderer" {...props} className={cn('abmex-MarkdownRenderer', !unstyled && markdownRendererVariants(), className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, ...(remarkPlugins ?? [])]}
        rehypePlugins={rehypePlugins}
        urlTransform={(url) => (allowedUrlSchemes.some((scheme) => url.startsWith(scheme)) ? url : defaultUrlTransform(url))}
        components={{ ...own, ...components }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
