// HighlightedText: an atom with no RAC counterpart. It renders a string whose
// matches are wrapped in delimiters (Postgres ts_headline's StartSel/StopSel,
// `<b>` and `</b>` by default) as text nodes, each match in a <mark>. Nothing is
// parsed as HTML and nothing goes through dangerouslySetInnerHTML, so markup in
// the value, a nested start delimiter and an unclosed one all render as inert
// text. The <mark> is a part the component renders by itself: configure it
// through `slotProps` (OD-2).
import { Fragment, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn, mergeSlotProps, useDefaults, type SlotPart, type StyleContract } from '../../contract/contract';

/** HighlightedText's look as a recipe, one function per part (OD-1). */
export const highlightedTextVariants = tv({
  slots: {
    root: '',
    mark: 'rounded-base bg-emphasis-soft text-emphasis-soft-fg',
  },
});
const styles = highlightedTextVariants();

export type HighlightedTextOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { HighlightedText?: HighlightedTextOwnProps }
}

export interface HighlightedTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, HighlightedTextOwnProps {
  /**
   * Classes added after the identity class `abmex-HighlightedText` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-HighlightedText'
   */
  className?: string;
  /** The text, with each match between `startSel` and `stopSel`. Empty or missing shows `fallback`. */
  value?: string | null;
  /** The delimiter that opens a match (ts_headline's StartSel). @default '<b>' */
  startSel?: string;
  /** The delimiter that closes a match (ts_headline's StopSel). @default '</b>' */
  stopSel?: string;
  /** Plain text shown, unparsed, when `value` is empty or missing. */
  fallback?: string | null;
  ref?: Ref<HTMLSpanElement>;
  /** The internally rendered part (OD-2): each match's `<mark>`. */
  slotProps?: { mark?: HTMLAttributes<HTMLElement> & SlotPart };
}

/**
 * The value as runs of plain text and matches. A start delimiter with no stop
 * delimiter after it is plain text to the end; a start delimiter inside a match
 * is part of the match's text. Empty delimiters mean no matches.
 */
function runs(value: string, startSel: string, stopSel: string): { text: string; match: boolean }[] {
  if (!startSel || !stopSel) return [{ text: value, match: false }];
  const out: { text: string; match: boolean }[] = [];
  let at = 0;
  while (at < value.length) {
    const start = value.indexOf(startSel, at);
    const stop = start < 0 ? -1 : value.indexOf(stopSel, start + startSel.length);
    if (stop < 0) {
      out.push({ text: value.slice(at), match: false });
      break;
    }
    if (start > at) out.push({ text: value.slice(at, start), match: false });
    const text = value.slice(start + startSel.length, stop);
    if (text) out.push({ text, match: true });
    at = stop + stopSel.length;
  }
  return out;
}

export function HighlightedText(input: HighlightedTextProps) {
  const { value, startSel = '<b>', stopSel = '</b>', fallback, unstyled, className, slotProps, ...props } = useDefaults('HighlightedText', input);
  const mark = mergeSlotProps({ 'data-slot': 'highlighted-text-mark', className: cn('abmex-HighlightedText-Mark', !unstyled && styles.mark()) } as SlotPart, slotProps?.mark, undefined);
  let content: ReactNode = fallback ?? null;
  if (value) {
    content = runs(value, startSel, stopSel).map((run, index) =>
      run.match ? <mark key={index} {...mark}>{run.text}</mark> : <Fragment key={index}>{run.text}</Fragment>,
    );
  }
  return (
    <span data-slot="highlighted-text" {...props} className={cn('abmex-HighlightedText', !unstyled && styles.root(), className)}>
      {content}
    </span>
  );
}
