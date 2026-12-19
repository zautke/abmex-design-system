// CodeBlock: a compound with no RAC counterpart: a fenced code block with a
// language header, the ABMEX CopyButton and a Prism-highlighted body whose
// every colour is a theme token (prismTokens.ts), so code follows the theme.
// Its heavy dependency (react-syntax-highlighter 16.1.1) is reachable only
// through this component's own subpath, `@abmex/ui-v2/CodeBlock`; the package
// root does not re-export it. The header, language label, copy button and
// body are parts the component renders by itself: configure them through
// `slotProps` (OD-2).
import type { HTMLAttributes, Ref } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tv } from 'tailwind-variants';
import { cn, mergeSlotProps, useDefaults, type SlotPart, type StyleContract } from '../../contract/contract';
import { CopyButton, type CopyButtonProps } from '../CopyButton/CopyButton';
import { prismTokens } from './prismTokens';

/** CodeBlock's look as a recipe, one function per part (OD-1). */
export const codeBlockVariants = tv({
  slots: {
    root: 'group relative my-4 min-w-0 max-w-full overflow-hidden rounded-base border border-border bg-code-bg text-fg',
    header: 'flex items-center justify-between border-b border-border bg-surface px-4 py-1.5',
    language: 'font-mono text-2xs text-fg-muted',
    copy: 'opacity-0 transition-opacity duration-fast group-hover:opacity-100 group-focus-within:opacity-100',
    body: 'min-w-0 max-w-full p-4 text-xs leading-relaxed',
  },
});
const styles = codeBlockVariants();

export type CodeBlockOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { CodeBlock?: CodeBlockOwnProps }
}

type PartProps = HTMLAttributes<HTMLElement> & SlotPart;

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, CodeBlockOwnProps {
  /**
   * Classes added after the identity class `abmex-CodeBlock` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-CodeBlock'
   */
  className?: string;
  /** The code. */
  value: string;
  /** A Prism language name; empty or unknown highlights as plain text. @default 'text' */
  language?: string;
  ref?: Ref<HTMLDivElement>;
  /** The internally rendered parts (OD-2): `copy` takes CopyButton props (its `onCopy` seam included). */
  slotProps?: {
    header?: PartProps;
    language?: PartProps;
    copy?: Partial<Omit<CopyButtonProps, 'value' | 'className'>> & SlotPart;
    body?: PartProps;
  };
}

/** The highlighter's own inline styles, reset so the body part and tokens own the look. */
const highlighterStyle = {
  margin: 0,
  padding: 0,
  background: 'transparent',
  fontFamily: 'var(--font-mono)',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
  maxWidth: '100%',
} as const;

/** The <code> element's style: the token base, wrapping like the <pre> (Prism's base is `white-space: pre`). */
const codeStyle = { ...prismTokens['code[class*="language-"]'], whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } as const;

export function CodeBlock(input: CodeBlockProps) {
  const { value, language, unstyled, className, slotProps, ...props } = useDefaults('CodeBlock', input);
  const name = language || 'text';
  const part = (slot: string, identity: string, defaults: string) => ({ 'data-slot': slot, className: cn(identity, !unstyled && defaults) });
  return (
    <div data-slot="code-block" {...props} className={cn('abmex-CodeBlock', !unstyled && styles.root(), className)}>
      <div {...mergeSlotProps(part('code-block-header', 'abmex-CodeBlock-Header', styles.header()), slotProps?.header, undefined)}>
        <span {...mergeSlotProps(part('code-block-language', 'abmex-CodeBlock-Language', styles.language()), slotProps?.language, undefined)}>{name}</span>
        <CopyButton
          unstyled={unstyled}
          {...mergeSlotProps<Partial<CopyButtonProps> & SlotPart, undefined>(
            { 'aria-label': `Copy ${name} code`, ...part('code-block-copy', 'abmex-CodeBlock-Copy', styles.copy()) } as Partial<CopyButtonProps> & SlotPart,
            slotProps?.copy,
            undefined,
          )}
          value={value}
        />
      </div>
      <div {...mergeSlotProps(part('code-block-body', 'abmex-CodeBlock-Body', styles.body()), slotProps?.body, undefined)}>
        <SyntaxHighlighter language={name} style={prismTokens} customStyle={highlighterStyle} codeTagProps={{ style: codeStyle }} wrapLines wrapLongLines PreTag="pre">
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
