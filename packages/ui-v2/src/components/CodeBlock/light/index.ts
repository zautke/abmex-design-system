// `@abmex/ui-v2/CodeBlock/light`: the same CodeBlock with no default highlighter, so the full Prism build
// (about 230 kB gzipped) is never bundled. Pass `highlighter`, for example `PrismLight` with your languages.
import { codeBlockParts } from '../controls';
import { useCodeBlock, type CodeBlockProps } from '../useCodeBlock';

export { codeBlockVariants } from '../useCodeBlock';
export type { CodeBlockControlProps, CodeBlockCopyButtonProps } from '../controls';
export type { CodeBlockOwnProps, CodeBlockProps, CodeHighlighterProps } from '../useCodeBlock';

export const CodeBlock = Object.assign((props: CodeBlockProps) => useCodeBlock(props), codeBlockParts, { displayName: 'CodeBlock' });
