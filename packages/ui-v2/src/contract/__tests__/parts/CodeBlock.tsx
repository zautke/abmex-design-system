// Docgen for CodeBlock's parts (see ./docs.ts).
import { CodeBlock, type CodeBlockControlProps, type CodeBlockCopyButtonProps } from '../../../components/CodeBlock';
import type { Part } from './docs';

/** `CodeBlock.CopyButton` (ABMEX, on IconButton): copies the block's `value` exactly as given. Its icon changes to a check mark, or a cross when the copy fails. It renders only inside CodeBlock. */
export const CodeBlockCopyButton = CodeBlock.CopyButton as Part<CodeBlockCopyButtonProps, {
  /**
   * Classes added after the identity class `abmex-CodeBlock-CopyButton` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-CodeBlock-CopyButton'
   */
  className?: CodeBlockCopyButtonProps['className'];
}>;
/** `CodeBlock.LineNumbersToggle` (ABMEX, on IconButton): shows and hides the line numbers, whose column opens and closes. It renders nothing without a highlighter. It renders only inside CodeBlock. */
export const CodeBlockLineNumbersToggle = CodeBlock.LineNumbersToggle as Part<CodeBlockControlProps, {
  /**
   * Classes added after the identity class `abmex-CodeBlock-LineNumbersToggle` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-CodeBlock-LineNumbersToggle'
   */
  className?: CodeBlockControlProps['className'];
}>;
/** `CodeBlock.WrapToggle` (ABMEX, on IconButton): wraps long lines, or keeps them whole and scrolls the code sideways. It renders only inside CodeBlock. */
export const CodeBlockWrapToggle = CodeBlock.WrapToggle as Part<CodeBlockControlProps, {
  /**
   * Classes added after the identity class `abmex-CodeBlock-WrapToggle` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-CodeBlock-WrapToggle'
   */
  className?: CodeBlockControlProps['className'];
}>;
/** `CodeBlock.ExpandToggle` (ABMEX, on IconButton): removes and restores the `maxHeight` cut. It renders nothing while the code fits. It renders only inside CodeBlock. */
export const CodeBlockExpandToggle = CodeBlock.ExpandToggle as Part<CodeBlockControlProps, {
  /**
   * Classes added after the identity class `abmex-CodeBlock-ExpandToggle` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-CodeBlock-ExpandToggle'
   */
  className?: CodeBlockControlProps['className'];
}>;
