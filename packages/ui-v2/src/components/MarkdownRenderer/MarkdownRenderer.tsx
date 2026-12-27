// MarkdownRenderer: a compound with no RAC counterpart: GitHub-flavoured
// Markdown (react-markdown 10.1.0 + remark-gfm 4.0.1) rendered with ABMEX
// components: fenced code is the ABMEX CodeBlock, headings are the ABMEX
// Heading, links are the ABMEX Link. Plain elements (paragraphs, lists,
// tables, inline code, quotes) are styled from the root recipe by descendant
// selectors, so `unstyled` drops them in one place and the markup stays the
// HTML react-markdown emits. Its dependencies are reachable only through this
// component's own subpath, `@abmex/ui-v2/MarkdownRenderer`;
// `@abmex/ui-v2/MarkdownRenderer/light` is the same component on the light
// CodeBlock.
//
// Seams (no app plumbing in the component): `renderLink` renders a link
// scheme the host owns; `allowedUrlSchemes` lets such a scheme through
// react-markdown's URL sanitiser; `components` overrides any element
// renderer (react-markdown's own API, passed through); `remarkPlugins` and
// `rehypePlugins` extend the parser; `fences` renders a fence language yourself.
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { useMarkdownRenderer, type MarkdownRendererProps } from './useMarkdownRenderer';

export { markdownRendererVariants } from './useMarkdownRenderer';
export type { MarkdownFenceProps, MarkdownRendererOwnProps, MarkdownRendererProps } from './useMarkdownRenderer';

export function MarkdownRenderer(props: MarkdownRendererProps) {
  return useMarkdownRenderer(props, CodeBlock);
}
