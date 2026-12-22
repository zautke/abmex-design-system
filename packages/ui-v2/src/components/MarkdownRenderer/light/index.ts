// `@abmex/ui-v2/MarkdownRenderer/light`: the same MarkdownRenderer on `@abmex/ui-v2/CodeBlock/light`, so the full
// Prism build is never bundled. Pass the highlighter through `codeBlockProps`.
import { CodeBlock } from '../../CodeBlock/light';
import { useMarkdownRenderer, type MarkdownRendererProps } from '../useMarkdownRenderer';

export { markdownRendererVariants } from '../useMarkdownRenderer';
export type { MarkdownFenceProps, MarkdownRendererOwnProps, MarkdownRendererProps } from '../useMarkdownRenderer';

export function MarkdownRenderer(props: MarkdownRendererProps) {
  return useMarkdownRenderer(props, CodeBlock);
}
