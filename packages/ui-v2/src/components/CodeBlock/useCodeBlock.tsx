// The CodeBlock implementation, shared by its two entries. It imports no
// highlighter: `@abmex/ui-v2/CodeBlock` passes the full Prism build as the
// default and `@abmex/ui-v2/CodeBlock/light` passes none, so a consumer of the
// light entry bundles only the languages it registers.
import type { ComponentType, CSSProperties, ElementType, HTMLAttributes, Ref } from 'react';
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
    copy: '',
    body: 'min-w-0 max-w-full p-4 text-xs leading-relaxed',
  },
  variants: {
    copyVisibility: {
      hover: { copy: 'opacity-0 transition-opacity duration-fast group-hover:opacity-100 group-focus-within:opacity-100' },
      always: {},
    },
  },
  defaultVariants: { copyVisibility: 'hover' },
});

export type CodeBlockOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { CodeBlock?: CodeBlockOwnProps }
}

/** What CodeBlock passes its highlighter: the react-syntax-highlighter props it uses. */
export interface CodeHighlighterProps {
  children: string | string[];
  language?: string;
  style?: { [key: string]: CSSProperties };
  customStyle?: CSSProperties;
  codeTagProps?: HTMLAttributes<HTMLElement>;
  wrapLines?: boolean;
  wrapLongLines?: boolean;
  showLineNumbers?: boolean;
  lineNumberStyle?: CSSProperties | ((line: number) => CSSProperties);
  PreTag?: ElementType;
  tabIndex?: number;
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
  /**
   * When the copy button shows: on hover or focus inside the block, or always. Use `always`
   * where touch users need it.
   * @default 'hover'
   */
  copyVisibility?: 'hover' | 'always';
  /** Wrap long lines; `false` keeps them whole and scrolls the code sideways. @default true */
  wrap?: boolean;
  /** Number the lines. Needs a highlighter. @default false */
  showLineNumbers?: boolean;
  /** Extra names for the highlighter's languages, `{ zsh: 'bash' }`. The header keeps the name given in `language`. */
  languageAliases?: Readonly<Record<string, string>>;
  /**
   * The react-syntax-highlighter component that colours the code. The default entry uses the full
   * Prism build; the `/light` entry has no default and shows plain code until it gets one, for
   * example `PrismLight` with the languages you register.
   */
  highlighter?: ComponentType<CodeHighlighterProps>;
  ref?: Ref<HTMLDivElement>;
  /** The internally rendered parts (OD-2): `copy` takes CopyButton props (its `onCopy` seam included). */
  slotProps?: {
    header?: PartProps;
    language?: PartProps;
    copy?: Partial<Omit<CopyButtonProps, 'value' | 'className'>> & SlotPart;
    body?: PartProps;
  };
}

/** Fence names whose Prism name differs in every build. */
const ALIASES: Readonly<Record<string, string>> = { 'c++': 'cpp', 'c#': 'csharp' };

const lookup = (table: Readonly<Record<string, string>> | undefined, name: string) => (table && Object.hasOwn(table, name) ? table[name] : undefined);

/** The highlighter's own inline styles, reset so the body part and tokens own the look. */
const highlighterStyle = { margin: 0, padding: 0, background: 'transparent', fontFamily: 'var(--font-mono)', maxWidth: '100%' } as const;
const WRAP = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } as const;
const SCROLL = { whiteSpace: 'pre', overflowWrap: 'normal' } as const;
const lineNumberStyle = { color: 'var(--fg-muted)' } as const;

/** Renders a CodeBlock; `defaultHighlighter` is what the entry supplies. */
export function useCodeBlock(input: CodeBlockProps, defaultHighlighter?: ComponentType<CodeHighlighterProps>) {
  const {
    value, language, copyVisibility = 'hover', wrap = true, showLineNumbers = false, languageAliases, highlighter: Highlighter = defaultHighlighter,
    unstyled, className, slotProps, ...props
  } = useDefaults('CodeBlock', input);
  const styles = codeBlockVariants({ copyVisibility });
  const name = language || 'text';
  const part = (slot: string, identity: string, defaults: string) => ({ 'data-slot': slot, className: cn(identity, !unstyled && defaults) });
  const preStyle: CSSProperties = { ...highlighterStyle, ...(wrap ? { ...WRAP, wordBreak: 'break-word' } : { ...SCROLL, overflowX: 'auto' }) };
  // The <code> element's style: the token base, wrapping like the <pre> (Prism's base is `white-space: pre`).
  const codeStyle = { ...prismTokens['code[class*="language-"]'], ...(wrap ? WRAP : SCROLL) };
  // A box that scrolls must be reachable by keyboard.
  const scrollFocus = wrap ? {} : { tabIndex: 0 };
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
        {Highlighter ? (
          <Highlighter
            language={lookup(languageAliases, name) ?? lookup(ALIASES, name) ?? name}
            style={prismTokens}
            customStyle={preStyle}
            codeTagProps={{ style: codeStyle }}
            wrapLines
            wrapLongLines={wrap}
            showLineNumbers={showLineNumbers}
            lineNumberStyle={lineNumberStyle}
            PreTag="pre"
            {...scrollFocus}
          >
            {value}
          </Highlighter>
        ) : (
          <pre style={preStyle} {...scrollFocus}><code style={codeStyle}>{value}</code></pre>
        )}
      </div>
    </div>
  );
}
