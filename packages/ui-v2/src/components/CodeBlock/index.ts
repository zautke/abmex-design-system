// CF-32: one entry per component (`@abmex/ui-v2/CodeBlock`), and the only way to it: the package root does not
// re-export CodeBlock, so react-syntax-highlighter loads only for a consumer that imports this subpath.
export { CodeBlock, codeBlockVariants } from './CodeBlock';
export type { CodeBlockControlProps, CodeBlockCopyButtonProps, CodeBlockOwnProps, CodeBlockProps, CodeHighlighterProps } from './CodeBlock';
