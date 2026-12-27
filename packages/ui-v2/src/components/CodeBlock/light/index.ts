// `@abmex/ui-v2/CodeBlock/light`: the same CodeBlock with no default highlighter, so the full Prism build
// (about 230 kB gzipped) is never bundled. Pass `highlighter`, for example `PrismLight` with your languages.
import { useCodeBlock, type CodeBlockProps } from '../useCodeBlock';

export { codeBlockVariants } from '../useCodeBlock';
export type { CodeBlockOwnProps, CodeBlockProps, CodeHighlighterProps } from '../useCodeBlock';

export function CodeBlock(props: CodeBlockProps) {
  return useCodeBlock(props);
}
