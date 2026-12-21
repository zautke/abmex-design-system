// CF-32: one entry per component (`@abmex/ui-v2/MarkdownRenderer`), and the only way to it: the package root does not
// re-export it, so react-markdown and remark-gfm (and CodeBlock's highlighter) load only for a consumer of this subpath.
export { MarkdownRenderer, markdownRendererVariants } from './MarkdownRenderer';
export type { MarkdownFenceProps, MarkdownRendererOwnProps, MarkdownRendererProps } from './MarkdownRenderer';
