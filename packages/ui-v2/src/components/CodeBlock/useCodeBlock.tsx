// The CodeBlock implementation, shared by its two entries. It imports no
// highlighter: `@abmex/ui-v2/CodeBlock` passes the full Prism build as the
// default and `@abmex/ui-v2/CodeBlock/light` passes none, so a consumer of the
// light entry bundles only the languages it registers.
import { useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn, mergeSlotProps, useDefaults, type SlotPart, type StyleContract } from '../../contract/contract';
import { CopyButton, type CopyButtonProps } from '../CopyButton/CopyButton';
import { CollapseGlyph, ExpandGlyph, HashGlyph, WrapGlyph } from '../Glyph/Glyph';
import { IconButton, type IconButtonProps } from '../IconButton/IconButton';
import { ToggleButton, type ToggleButtonProps } from '../ToggleButton/ToggleButton';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';
import { formatJson } from './formatJson';
import { prismTokens } from './prismTokens';

/** CodeBlock's look as a recipe, one function per part (OD-1). */
export const codeBlockVariants = tv({
  slots: {
    root: 'group relative my-4 min-w-0 max-w-full overflow-hidden rounded-base border border-border bg-code-bg text-fg',
    header: 'flex items-center justify-between gap-2 border-b border-border bg-surface px-4 py-1.5',
    // Names give way to the controls, which never shrink.
    fileName: 'min-w-0 truncate font-mono text-xs text-fg',
    language: 'min-w-0 truncate font-mono text-2xs text-fg-muted',
    controls: 'flex shrink-0 items-center gap-1',
    copy: 'shrink-0',
    body: 'min-w-0 max-w-full p-4 text-mono leading-relaxed',
  },
  variants: {
    copyVisibility: {
      hover: { copy: 'opacity-0 transition-opacity duration-fast group-hover:opacity-100 group-focus-within:opacity-100' },
      always: {},
    },
    variant: {
      header: { fileName: 'me-auto' },
      // The blog's code block: nothing above the code, and the controls over its top right corner.
      floating: {
        // isolate: the bar's stacking stays inside the block.
        root: 'isolate rounded-lg',
        // As high as the bar, which lies over it.
        header: 'min-h-11 pe-36',
        controls: 'absolute end-2 top-1.5 z-layer-sticky rounded-base bg-surface p-0.5 shadow-surface',
      },
    },
    // Whether a header (the file name) is there for the floating bar to lie on.
    // A long name shortens before the language does.
    named: { true: { language: 'max-w-1/3 shrink-0' }, false: {} },
  },
  compoundVariants: [
    // The whole bar shows and hides, not the copy button alone; where nothing can hover, it stays.
    { variant: 'floating', copyVisibility: 'hover', class: { copy: 'opacity-100', controls: 'opacity-0 transition-opacity duration-fast group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100' } },
    // A bar that is always there must not lie on the first line.
    { variant: 'floating', copyVisibility: 'always', named: false, class: { body: 'pt-12' } },
  ],
  defaultVariants: { copyVisibility: 'hover', variant: 'header', named: false },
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
  PreTag?: ElementType;
  tabIndex?: number;
}

type PartProps = HTMLAttributes<HTMLElement> & SlotPart;
type ControlProps = Partial<Omit<ToggleButtonProps, 'className' | 'style' | 'children' | 'isSelected' | 'onChange'>> & SlotPart;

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
  /**
   * `header` has a bar above the code with the language and the controls. `floating` has no bar: the controls are
   * icons over the top right corner of the code, shown on hover or focus (`copyVisibility`), and the language is not shown.
   * @default 'header'
   */
  variant?: 'header' | 'floating';
  /** A file name or title, shown above the code. */
  fileName?: string;
  /**
   * Show JSON (`language="json"`) indented by two spaces. Only white space changes, so every number, key and
   * escape reads as given; text that is not valid JSON is shown as it is. Copying copies `value`, not this view.
   * @default false
   */
  format?: boolean;
  /** Wrap long lines; `false` keeps them whole and scrolls the code sideways. Set it to control the state. */
  wrap?: boolean;
  /** Whether long lines wrap at first, when `wrap` is not set. @default true */
  defaultWrap?: boolean;
  onWrapChange?: (wrap: boolean) => void;
  /** Show the word-wrap button. @default false */
  wrapControl?: boolean;
  /** Number the lines. Needs a highlighter. Set it to control the state. */
  showLineNumbers?: boolean;
  /** Whether lines are numbered at first, when `showLineNumbers` is not set. @default false */
  defaultShowLineNumbers?: boolean;
  onShowLineNumbersChange?: (showLineNumbers: boolean) => void;
  /** Show the line-number button. @default false */
  lineNumbersControl?: boolean;
  /**
   * A CSS length in rem. Taller code is cut at this height and scrolls, and an expand button removes the
   * cut. Code that fits is not cut and has no button.
   */
  maxHeight?: string;
  /** Whether the `maxHeight` cut is removed. Set it to control the state. */
  expanded?: boolean;
  /** @default false */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /**
   * Code with more characters than this is shown without colours, because highlighting blocks the page while it
   * runs. No limit unless set.
   */
  highlightLimit?: number;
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
    fileName?: PartProps;
    /** The group of controls. `children` are the consumer's own, placed before the built-in ones. */
    controls?: PartProps;
    /** `aria-label` (on `expand`, `label`) names the button and shows in its tooltip. */
    wrap?: ControlProps;
    lineNumbers?: ControlProps;
    expand?: Partial<Omit<IconButtonProps, 'className' | 'style' | 'icon' | 'onPress'>> & SlotPart;
    copy?: Partial<Omit<CopyButtonProps, 'value' | 'className'>> & SlotPart;
    body?: PartProps;
  };
}

/** Fence names whose Prism name differs in every build. */
const ALIASES: Readonly<Record<string, string>> = { 'c++': 'cpp', 'c#': 'csharp' };

const lookup = (table: Readonly<Record<string, string>> | undefined, name: string) => (table && Object.hasOwn(table, name) ? table[name] : undefined);

/** The highlighter's own inline styles, reset so the body part and tokens own the look. */
const highlighterStyle = { margin: 0, padding: 0, background: 'transparent', fontFamily: 'var(--font-mono)', fontSize: 'inherit', maxWidth: '100%' } as const;
const WRAP = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } as const;
const SCROLL = { whiteSpace: 'pre', overflowWrap: 'normal' } as const;

/** The value the consumer controls, or the component's own. */
function useToggle(controlled: boolean | undefined, initial: boolean, onChange: ((next: boolean) => void) | undefined) {
  const [own, setOwn] = useState(initial);
  return [controlled ?? own, (next: boolean) => { setOwn(next); onChange?.(next); }] as const;
}

/** Whether the code is taller than `maxHeight`, whether or not it is cut to it now. */
function useTallerThan(maxHeight: string | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const [taller, setTaller] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !maxHeight) return setTaller(false);
    const measure = () => {
      // Cut to the limit for the reading only, so an expanded block can be compared with it too.
      const before = el.getAttribute('style');
      el.style.maxHeight = maxHeight;
      const next = el.scrollHeight > el.clientHeight + 1;
      if (before === null) el.removeAttribute('style');
      else el.setAttribute('style', before);
      setTaller(next);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  });
  return [ref, taller] as const;
}

/** An icon button that switches something on and off; its name does not change, its pressed state does. */
function Control({ label, children, ...props }: Omit<ToggleButtonProps, 'children'> & { label: string; children: ReactNode }) {
  return (
    <TooltipTrigger>
      <ToggleButton variant="ghost" size="sm" iconOnly aria-label={label} {...props}>{children}</ToggleButton>
      <Tooltip unstyled={props.unstyled}>{label}</Tooltip>
    </TooltipTrigger>
  );
}

/** Renders a CodeBlock; `defaultHighlighter` is what the entry supplies. */
export function useCodeBlock(input: CodeBlockProps, defaultHighlighter?: ComponentType<CodeHighlighterProps>) {
  const {
    value, language, copyVisibility = 'hover', variant = 'header', fileName, format = false,
    wrap: wrapProp, defaultWrap = true, onWrapChange, wrapControl = false,
    showLineNumbers: numbersProp, defaultShowLineNumbers = false, onShowLineNumbersChange, lineNumbersControl = false,
    maxHeight, expanded: expandedProp, defaultExpanded = false, onExpandedChange, highlightLimit = Infinity,
    languageAliases, highlighter = defaultHighlighter, unstyled, className, slotProps, ...props
  } = useDefaults('CodeBlock', input);
  const [wrap, setWrap] = useToggle(wrapProp, defaultWrap, onWrapChange);
  const [showLineNumbers, setShowLineNumbers] = useToggle(numbersProp, defaultShowLineNumbers, onShowLineNumbersChange);
  const [expanded, setExpanded] = useToggle(expandedProp, defaultExpanded, onExpandedChange);
  const [bodyRef, taller] = useTallerThan(maxHeight);
  const name = language || 'text';
  const code = useMemo(() => (format && name === 'json' ? formatJson(value) : value), [format, name, value]);
  const Highlighter = code.length > highlightLimit ? undefined : highlighter;
  const styles = codeBlockVariants({ copyVisibility, variant, named: Boolean(fileName) });
  const floating = variant === 'floating';
  const cut = taller && !expanded;
  const part = (slot: string, identity: string, defaults: string) => ({ 'data-slot': slot, className: cn(identity, !unstyled && defaults) });
  const preStyle: CSSProperties = {
    ...highlighterStyle,
    ...(wrap ? { ...WRAP, wordBreak: 'break-word' } : { ...SCROLL, overflowX: 'auto' }),
    // Cut code scrolls both ways in one box, the body, so its sideways scrollbar is not below the cut.
    ...(cut && !wrap && { overflowX: 'visible', maxWidth: 'none' }),
  };
  // The <code> element's style: the token base, wrapping like the <pre> (Prism's base is `white-space: pre`).
  const codeStyle = { ...prismTokens['code[class*="language-"]'], ...(wrap ? WRAP : SCROLL) };
  // A box that scrolls must be reachable by keyboard.
  const scrollFocus = wrap || cut ? {} : { tabIndex: 0 };
  const cutProps = cut ? { tabIndex: 0, role: 'group', 'aria-label': `${fileName ?? name} code` } : {};
  const control = (key: 'wrap' | 'lineNumbers', slot: string, identity: string, label: string) => ({
    ...mergeSlotProps<ControlProps, undefined>({ unstyled, ...part(slot, identity, '') }, slotProps?.[key], undefined),
    label: slotProps?.[key]?.['aria-label'] ?? label,
  });
  const expandLabel = slotProps?.expand?.label ?? 'Show all lines';
  const { children: extra, ...controlsProps } = slotProps?.controls ?? {};
  const controls = (
    <>
      {extra}
      {wrapControl && (
        <Control {...control('wrap', 'code-block-wrap', 'abmex-CodeBlock-Wrap', 'Wrap long lines')} isSelected={wrap} onChange={setWrap}><WrapGlyph unstyled={unstyled} /></Control>
      )}
      {lineNumbersControl && (
        <Control {...control('lineNumbers', 'code-block-line-numbers', 'abmex-CodeBlock-LineNumbers', 'Line numbers')} isSelected={showLineNumbers} onChange={setShowLineNumbers}><HashGlyph unstyled={unstyled} /></Control>
      )}
      {taller && (
        <TooltipTrigger>
          <IconButton
            label={expandLabel}
            size="sm"
            unstyled={unstyled}
            aria-expanded={expanded}
            {...mergeSlotProps<SlotPart, undefined>(part('code-block-expand', 'abmex-CodeBlock-Expand', ''), slotProps?.expand, undefined)}
            icon={expanded ? <CollapseGlyph unstyled={unstyled} /> : <ExpandGlyph unstyled={unstyled} />}
            onPress={() => setExpanded(!expanded)}
          />
          <Tooltip unstyled={unstyled}>{expandLabel}</Tooltip>
        </TooltipTrigger>
      )}
      <CopyButton
        unstyled={unstyled}
        iconOnly={floating}
        {...mergeSlotProps<Partial<CopyButtonProps> & SlotPart, undefined>(
          { 'aria-label': `Copy ${name} code`, ...part('code-block-copy', 'abmex-CodeBlock-Copy', styles.copy()) } as Partial<CopyButtonProps> & SlotPart,
          slotProps?.copy,
          undefined,
        )}
        value={value}
      />
    </>
  );
  // Today's header holds the copy button directly; the group appears with the first control that joins it.
  const grouped = floating || extra || wrapControl || lineNumbersControl || taller;
  const bar = grouped ? <div {...mergeSlotProps(part('code-block-controls', 'abmex-CodeBlock-Controls', styles.controls()), controlsProps, undefined)}>{controls}</div> : controls;
  return (
    <div data-slot="code-block" {...props} className={cn('abmex-CodeBlock', !unstyled && styles.root(), className)}>
      {(!floating || fileName) && (
        <div {...mergeSlotProps(part('code-block-header', 'abmex-CodeBlock-Header', styles.header()), slotProps?.header, undefined)}>
          {fileName && <span title={fileName} {...mergeSlotProps(part('code-block-file-name', 'abmex-CodeBlock-FileName', styles.fileName()), slotProps?.fileName, undefined)}>{fileName}</span>}
          {!floating && <span {...mergeSlotProps(part('code-block-language', 'abmex-CodeBlock-Language', styles.language()), slotProps?.language, undefined)}>{name}</span>}
          {!floating && bar}
        </div>
      )}
      {floating && bar}
      <div
        ref={bodyRef}
        {...cutProps}
        {...mergeSlotProps<PartProps, undefined>({ ...part('code-block-body', 'abmex-CodeBlock-Body', styles.body()), ...(cut && { style: { maxHeight, overflow: 'auto' } }) }, slotProps?.body, undefined)}
      >
        {Highlighter ? (
          <Highlighter
            language={lookup(languageAliases, name) ?? lookup(ALIASES, name) ?? name}
            style={prismTokens}
            customStyle={preStyle}
            codeTagProps={{ style: codeStyle }}
            wrapLines
            wrapLongLines={wrap}
            showLineNumbers={showLineNumbers}
            PreTag="pre"
            {...scrollFocus}
          >
            {code}
          </Highlighter>
        ) : (
          <pre style={preStyle} {...scrollFocus}><code style={codeStyle}>{code}</code></pre>
        )}
      </div>
    </div>
  );
}
