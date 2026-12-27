// CodeBlock's controls: dot parts, each an IconButton with a tooltip. They read the block's state from its
// context, so a consumer can place them in any order in `<CodeBlock>`'s children, beside controls of their own.
import { cn, createCompoundContext, kebab, type StyleContract } from '../../contract/contract';
import { CopyButton as SystemCopyButton, type CopyButtonProps } from '../CopyButton/CopyButton';
import { CollapseGlyph, ExpandGlyph, HashGlyph, WrapGlyph } from '../Glyph/Glyph';
import { IconButton, type IconButtonProps } from '../IconButton/IconButton';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';

export interface CodeBlockScope extends StyleContract {
  value: string;
  /** The language as given, for the copy button's name. */
  name: string;
  /** The copy button is an icon in the floating bar, and text in the header. */
  iconOnly: boolean;
  copyClass: string;
  wrap: boolean;
  setWrap: (wrap: boolean) => void;
  showLineNumbers: boolean;
  setShowLineNumbers: (show: boolean) => void;
  /** Only a highlighter numbers lines. */
  canNumber: boolean;
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  /** The code is taller than `maxHeight`. */
  taller: boolean;
}

export const [CodeBlockContext, usePart] = createCompoundContext<CodeBlockScope>('CodeBlock');

/** The props of a control: IconButton's, without the icon and the action, which are the control's own. */
export interface CodeBlockControlProps extends Omit<IconButtonProps, 'icon' | 'label' | 'onPress' | 'className'> {
  /** The accessible name, shown in the tooltip. It does not change with the state: the pressed or expanded state does. */
  label?: string;
  /** Classes added after the part's identity class and default classes (dropped by `unstyled`). */
  className?: string;
}

function Control({ part, label, className, ...props }: Omit<IconButtonProps, 'className'> & { part: string; className?: string }) {
  const scope = usePart(part);
  const unstyled = props.unstyled ?? scope.unstyled;
  return (
    <TooltipTrigger>
      <IconButton
        size="sm"
        {...props}
        label={label}
        unstyled={unstyled}
        data-slot={`code-block-${kebab(part)}`}
        className={cn(`abmex-CodeBlock-${part}`, !unstyled && 'aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-fg', className)}
      />
      <Tooltip unstyled={unstyled}>{label}</Tooltip>
    </TooltipTrigger>
  );
}

/** Shows and hides the line numbers. Renders nothing in a block without a highlighter, which cannot number lines. */
export function LineNumbersToggle({ label = 'Line numbers', ...props }: CodeBlockControlProps) {
  const { canNumber, showLineNumbers, setShowLineNumbers, unstyled } = usePart('LineNumbersToggle');
  if (!canNumber) return null;
  return <Control part="LineNumbersToggle" {...props} label={label} aria-pressed={showLineNumbers} icon={<HashGlyph unstyled={unstyled} />} onPress={() => setShowLineNumbers(!showLineNumbers)} />;
}

/** Wraps long lines, or keeps them whole and scrolls the code sideways. */
export function WrapToggle({ label = 'Wrap long lines', ...props }: CodeBlockControlProps) {
  const { wrap, setWrap, unstyled } = usePart('WrapToggle');
  return <Control part="WrapToggle" {...props} label={label} aria-pressed={wrap} icon={<WrapGlyph unstyled={unstyled} />} onPress={() => setWrap(!wrap)} />;
}

/** Removes and restores the `maxHeight` cut. Renders nothing while the code fits. */
export function ExpandToggle({ label = 'Show all lines', ...props }: CodeBlockControlProps) {
  const { taller, expanded, setExpanded, unstyled } = usePart('ExpandToggle');
  if (!taller) return null;
  const icon = expanded ? <CollapseGlyph unstyled={unstyled} /> : <ExpandGlyph unstyled={unstyled} />;
  return <Control part="ExpandToggle" {...props} label={label} aria-expanded={expanded} icon={icon} onPress={() => setExpanded(!expanded)} />;
}

export interface CodeBlockCopyButtonProps extends Partial<Omit<CopyButtonProps, 'value' | 'className'>> {
  /** Classes added after the part's identity class and default classes (dropped by `unstyled`). */
  className?: string;
}

/** Copies the code exactly as given in `value`: not the formatted view, and never the line numbers. */
export function CopyButton({ className, ...props }: CodeBlockCopyButtonProps) {
  const { value, name, iconOnly, copyClass, unstyled } = usePart('CopyButton');
  return (
    <SystemCopyButton
      unstyled={unstyled}
      iconOnly={iconOnly}
      aria-label={`Copy ${name} code`}
      {...props}
      data-slot="code-block-copy-button"
      className={cn('abmex-CodeBlock-CopyButton', !unstyled && copyClass, className)}
      value={value}
    />
  );
}

/** The dot parts, the same on both entries. */
export const codeBlockParts = { CopyButton, LineNumbersToggle, WrapToggle, ExpandToggle };
