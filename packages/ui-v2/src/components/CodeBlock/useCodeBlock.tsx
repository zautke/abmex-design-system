// The CodeBlock implementation, shared by its two entries. It imports no
// highlighter: `@abmex/ui-v2/CodeBlock` passes the full Prism build as the
// default and `@abmex/ui-v2/CodeBlock/light` passes none, so a consumer of the
// light entry bundles only the languages it registers.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode, type Ref, type RefObject } from 'react';
import { tv } from 'tailwind-variants';
import { cn, mergeSlotProps, useDefaults, type SlotPart, type StyleContract } from '../../contract/contract';
import { codeBlockParts, CodeBlockContext, type CodeBlockCopyButtonProps, type CodeBlockScope } from './controls';
import { formatJson } from './formatJson';
import { prismTokens } from './prismTokens';

/** CodeBlock's look as a recipe, one function per part (OD-1). */
export const codeBlockVariants = tv({
  slots: {
    root: 'group relative my-4 min-w-0 max-w-full overflow-hidden rounded-base border border-border bg-code-bg text-fg',
    header: 'flex items-center justify-between gap-2 border-b border-border bg-surface px-4 py-1.5',
    // Names give way to the controls, which never shrink.
    fileName: 'min-w-0 truncate font-mono text-fg',
    language: 'min-w-0 truncate font-mono text-2xs text-fg-muted',
    controls: 'flex shrink-0 items-center gap-1',
    copy: 'shrink-0',
    // code-gutter: the line numbers' column, which opens and closes (react-aria.tailwind.css of @abmex/themes).
    body: 'code-gutter min-w-0 max-w-full p-4 font-mono text-mono leading-relaxed',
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
  defaultVariants: { copyVisibility: 'hover', variant: 'floating', named: false },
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
  lineNumberStyle?: CSSProperties;
  lineProps?: () => HTMLAttributes<HTMLElement>;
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
  /**
   * `floating` has nothing above the code: the controls are icons over its top right corner, shown on hover or focus
   * (`copyVisibility`), and the language is not shown. `header` has a bar above the code with the language and the
   * controls.
   * @default 'floating'
   */
  variant?: 'floating' | 'header';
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
  /** Show the word-wrap button. @default true with `variant="floating"`, else false */
  wrapControl?: boolean;
  /** Number the lines. Needs a highlighter. Set it to control the state. */
  showLineNumbers?: boolean;
  /** Whether lines are numbered at first, when `showLineNumbers` is not set. @default false */
  defaultShowLineNumbers?: boolean;
  onShowLineNumbersChange?: (showLineNumbers: boolean) => void;
  /** Show the line-number button. @default true with `variant="floating"`, else false */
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
  /**
   * The controls, in place of the built-in ones: `CodeBlock.CopyButton`, `.LineNumbersToggle`, `.WrapToggle` and
   * `.ExpandToggle`, in your order and beside your own IconButtons.
   */
  children?: ReactNode;
  /** The internally rendered parts (OD-2): `copy` takes CopyButton props (its `onCopy` seam included). */
  slotProps?: {
    header?: PartProps;
    fileName?: PartProps;
    language?: PartProps;
    controls?: PartProps;
    copy?: CodeBlockCopyButtonProps & SlotPart;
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

/** A motion token's value in milliseconds (`250ms`, `.25s`); 0 without the theme. */
function milliseconds(value: string) {
  const [, amount, unit] = /^(\d*\.?\d+)(ms|s)$/.exec(value.trim()) ?? [];
  return amount ? Number(amount) * (unit === 's' ? 1000 : 1) : 0;
}

/**
 * The `maxHeight` cut: whether the code is taller than it, cut or not, and the glide between the two heights when
 * `expanded` changes. The glide opens with an ease-in and closes with an ease-out, like the line numbers, and takes
 * no time under reduced motion, where the duration token collapses.
 */
function useCut(ref: RefObject<HTMLDivElement | null>, maxHeight: string | undefined, expanded: boolean, animated: boolean) {
  const [taller, setTaller] = useState(false);
  const last = useRef({ expanded, height: 0 });
  const glide = useRef<Animation>(undefined);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !maxHeight) return setTaller(false);
    const measure = () => {
      // While it glides, the height is the animation's.
      if (glide.current?.playState === 'running') return;
      // Cut to the limit for the reading only, so an expanded block can be compared with it too.
      const before = el.getAttribute('style');
      el.style.maxHeight = maxHeight;
      const next = el.scrollHeight > el.clientHeight + 1;
      if (before === null) el.removeAttribute('style');
      else el.setAttribute('style', before);
      setTaller(next);
    };
    const from = last.current.height;
    const height = el.offsetHeight;
    if (last.current.expanded !== expanded && animated && from && from !== height && typeof el.animate === 'function') {
      const tokens = getComputedStyle(el);
      const at = (px: number) => ({ height: `${px}px`, maxHeight: `${px}px`, overflow: 'hidden' });
      glide.current?.cancel();
      glide.current = el.animate([at(from), at(height)], {
        duration: milliseconds(tokens.getPropertyValue('--duration-base')),
        easing: tokens.getPropertyValue(expanded ? '--ease-in-cubic' : '--ease-out-cubic').trim() || 'ease',
      });
    }
    last.current = { expanded, height };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  });
  return taller;
}

/** Whether to render the line numbers: while they show, and until their column has closed. */
function useNumbersPresent(ref: RefObject<HTMLDivElement | null>, show: boolean) {
  const [present, setPresent] = useState(show);
  if (show && !present) setPresent(true);
  useEffect(() => {
    if (show || !present) return;
    let current = true;
    const closing = ref.current?.getAnimations?.() ?? [];
    void Promise.allSettled(closing.map((animation) => animation.finished)).then(() => { if (current) setPresent(false); });
    return () => { current = false; };
  }, [ref, show, present]);
  return show || present;
}

/** Renders a CodeBlock; `defaultHighlighter` is what the entry supplies. */
export function useCodeBlock(input: CodeBlockProps, defaultHighlighter?: ComponentType<CodeHighlighterProps>) {
  const {
    value, language, copyVisibility = 'hover', variant = 'floating', fileName, format = false,
    wrap: wrapProp, defaultWrap = true, onWrapChange, wrapControl = variant === 'floating',
    showLineNumbers: numbersProp, defaultShowLineNumbers = false, onShowLineNumbersChange, lineNumbersControl = variant === 'floating',
    maxHeight, expanded: expandedProp, defaultExpanded = false, onExpandedChange, highlightLimit = Infinity,
    languageAliases, highlighter = defaultHighlighter, unstyled, className, slotProps, children, ...props
  } = useDefaults('CodeBlock', input);
  const [wrap, setWrap] = useToggle(wrapProp, defaultWrap, onWrapChange);
  const [showLineNumbers, setShowLineNumbers] = useToggle(numbersProp, defaultShowLineNumbers, onShowLineNumbersChange);
  const [expanded, setExpanded] = useToggle(expandedProp, defaultExpanded, onExpandedChange);
  const bodyRef = useRef<HTMLDivElement>(null);
  const taller = useCut(bodyRef, maxHeight, expanded, !unstyled);
  const numbered = useNumbersPresent(bodyRef, showLineNumbers);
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
  const digits = String(code.split('\n').length).length;
  const bodyStyle = {
    ...(cut && { maxHeight, overflow: 'auto' }),
    // The numbers and a gap of two characters; without them the column is closed.
    ...(showLineNumbers && Highlighter && !unstyled && { '--code-gutter': `${digits + 2}ch`, '--code-gutter-shown': 1 }),
  } as CSSProperties;
  // The highlighter sizes the numbers itself; the code-gutter utility does it instead, so that the column can move.
  const gutter = unstyled ? {} : {
    lineNumberStyle: { display: undefined, minWidth: undefined, paddingRight: undefined, textAlign: undefined },
    lineProps: () => ({ className: 'abmex-CodeBlock-Line', style: { display: 'block' } }),
  };
  const scope: CodeBlockScope = {
    unstyled, value, name, iconOnly: floating, copyClass: styles.copy(), wrap, setWrap, showLineNumbers, setShowLineNumbers,
    canNumber: Boolean(Highlighter), expanded, setExpanded, taller,
  };
  const { CopyButton, LineNumbersToggle, WrapToggle, ExpandToggle } = codeBlockParts;
  const copy = <CopyButton key="copy" {...slotProps?.copy} />;
  const toggles = [
    lineNumbersControl && <LineNumbersToggle key="numbers" />,
    wrapControl && <WrapToggle key="wrap" />,
    <ExpandToggle key="expand" />,
  ];
  // The header holds a lone copy button directly; the group appears with the first control that joins it.
  const grouped = floating || children !== undefined || wrapControl || lineNumbersControl || taller;
  const controls = children ?? (floating ? [copy, ...toggles] : [...toggles, copy]);
  const bar = grouped ? <div {...mergeSlotProps(part('code-block-controls', 'abmex-CodeBlock-Controls', styles.controls()), slotProps?.controls, undefined)}>{controls}</div> : copy;
  return (
    <CodeBlockContext value={scope}>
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
          {...mergeSlotProps<PartProps, undefined>({
            ...part('code-block-body', 'abmex-CodeBlock-Body', cn(styles.body(), showLineNumbers ? 'ease-in-cubic' : 'ease-out-cubic')),
            ...(Object.keys(bodyStyle).length > 0 && { style: bodyStyle }),
          }, slotProps?.body, undefined)}
        >
          {Highlighter ? (
            <Highlighter
              language={lookup(languageAliases, name) ?? lookup(ALIASES, name) ?? name}
              style={prismTokens}
              customStyle={preStyle}
              codeTagProps={{ style: codeStyle }}
              wrapLines
              wrapLongLines={wrap}
              showLineNumbers={numbered}
              {...gutter}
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
    </CodeBlockContext>
  );
}
