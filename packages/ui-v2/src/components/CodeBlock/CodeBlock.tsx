// CodeBlock: a compound with no RAC counterpart: a fenced code block with a bar
// of IconButton controls (controls.tsx) and a Prism-highlighted body whose
// every colour is a theme token (prismTokens.ts), so code follows the theme.
// Its heavy dependency (react-syntax-highlighter 16.1.1) is reachable only
// through this component's own subpath, `@abmex/ui-v2/CodeBlock`; the package
// root does not re-export it. `@abmex/ui-v2/CodeBlock/light` is the same
// component without the default highlighter. The header, language label and body are
// parts the component renders by itself: configure them through `slotProps`
// (OD-2). The controls are dot parts: place them yourself as children.
import { Prism } from 'react-syntax-highlighter';
import { codeBlockParts } from './controls';
import { useCodeBlock, type CodeBlockProps } from './useCodeBlock';

export type { CodeBlockControlProps, CodeBlockCopyButtonProps } from './controls';
export { codeBlockVariants } from './useCodeBlock';
export type { CodeBlockOwnProps, CodeBlockProps, CodeHighlighterProps } from './useCodeBlock';

function Root(props: CodeBlockProps) {
  return useCodeBlock(props, Prism);
}

/** `CodeBlock` (root) with its controls: `.CopyButton`, `.LineNumbersToggle`, `.WrapToggle`, `.ExpandToggle`. */
export const CodeBlock = Object.assign(Root, codeBlockParts);
