// ColorSystem: a compound with no RAC counterpart: one colour edited four ways
// (a 2D picker, hex, RGB, HSL and OKLCH channels). It composes the ABMEX
// TextField (hex) and Slider (each channel; RAC owns dragging, keyboard and
// ARIA), plus react-colorful's HexColorPicker (owner-approved, 5.7.0) for the
// 2D surface; culori 4.0.2 does the conversions. Both dependencies are
// reachable only through this component's own subpath,
// `@abmex/ui-v2/ColorSystem`.
//
// State is held in OKLCH, the space the theme is authored in, and every change
// is emitted as an `oklch(L% C H)` string, so L/C/H moves survive the round
// trip exactly (hex would quantise them to 8-bit sRGB).
import { useEffect, useId, useRef, useState, type HTMLAttributes, type Ref } from 'react';
import * as culori from 'culori';
import { HexColorPicker } from 'react-colorful';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Slider } from '../Slider/Slider';
import { TextField } from '../TextField/TextField';
import { formatChannelDisplay, normalizeChannelValue } from './channelValue';

/** ColorSystem's look as a recipe, one function per part (OD-1). */
export const colorSystemVariants = tv({
  slots: {
    root: 'flex w-80 max-w-full gap-3 rounded-base border border-border bg-overlay p-3 text-fg shadow-overlay',
    picker: 'w-25 shrink-0',
    controls: 'flex min-w-0 flex-1 flex-col gap-2',
    hex: 'grid grid-cols-[2rem_1fr] items-center gap-1.5 [&_input]:font-mono [&_input]:text-2xs',
    group: 'flex flex-col gap-1',
    groupLabel: 'text-xs font-bold uppercase tracking-wider text-fg',
    channel: 'grid grid-cols-[0.75rem_1fr_1.75rem] items-center gap-1.5',
    channelLetter: 'text-xs font-medium text-fg',
    channelValue: 'text-end font-mono text-2xs tabular-nums text-fg-muted',
  },
});
const styles = colorSystemVariants();

export type ColorSystemOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorSystem?: ColorSystemOwnProps }
}

export interface ColorSystemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'onChange'>, ColorSystemOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorSystem` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorSystem'
   */
  className?: string;
  /** The colour, in any CSS colour syntax culori parses (hex, rgb(), hsl(), oklch(), names). An unparseable value shows black. */
  color: string;
  /** Called with `oklch(L% C H)` on every change. */
  onChange: (color: string) => void;
  ref?: Ref<HTMLDivElement>;
}

type Oklch = { mode?: 'oklch'; l: number; c: number; h?: number; alpha?: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));
/** The fallback for an unparseable colour, built from channels (tokens only: no colour literal in source). */
const BLACK: Oklch = { mode: 'oklch', l: 0, c: 0, h: 0 };
const BLACK_HEX: string = culori.formatHex(BLACK);
const toOklch = (value: string): Oklch => culori.oklch(value) || BLACK;

/** `oklch(L% C H)`, rounded far below perceptual thresholds so equal colours compare equal as strings. */
function formatOklchCss(c: Oklch): string {
  const l = Number((c.l * 100).toFixed(2));
  const ch = Number((c.c || 0).toFixed(4));
  const h = Number(((((c.h ?? 0) % 360) + 360) % 360).toFixed(2));
  return `oklch(${l}% ${ch} ${h})`;
}

const PICKER_SIZE = { width: '100%', height: '7.5rem' };

const CHANNEL_NAMES: Record<string, string> = { R: 'Red', G: 'Green', B: 'Blue', H: 'Hue', S: 'Saturation', L: 'Lightness', C: 'Chroma' };

export function ColorSystem(input: ColorSystemProps) {
  const { color, onChange, unstyled, className, ...props } = useDefaults('ColorSystem', input);
  const s = (slot: keyof typeof styles) => (unstyled ? undefined : styles[slot]());
  const [current, setCurrent] = useState(() => toOklch(color));
  const [hexText, setHexText] = useState(() => culori.formatHex(toOklch(color)) || BLACK_HEX);
  // Outstanding echoes: strings this instance emitted that the parent has not
  // caught up with yet. A parent that persists asynchronously feeds them back
  // late and in order; re-applying one would snap the controls to a stale
  // value. When the parent reaches the latest emission the set is cleared, so
  // a later external value equal to an old emission (Reset to a colour picked
  // earlier) is applied, not mistaken for an echo. Contract: the parent
  // renders acknowledged values in order and reaches the latest emission
  // before it changes the colour on its own.
  const emitted = useRef(new Set<string>());
  const lastEmitted = useRef<string | null>(null);
  const id = useId();

  const rgb = culori.rgb(current) || culori.rgb(BLACK);
  const hsl = culori.hsl(current) || culori.hsl(BLACK);
  const hex = culori.formatHex(current) || BLACK_HEX;

  useEffect(() => {
    if (color === lastEmitted.current) {
      emitted.current.clear();
      return;
    }
    if (emitted.current.has(color)) return;
    emitted.current.clear();
    lastEmitted.current = null;
    const next = culori.oklch(color);
    if (next) {
      setCurrent(next);
      setHexText(culori.formatHex(next) || BLACK_HEX);
    }
  }, [color]);

  const commit = (next: Oklch, typedHex?: string) => {
    const safe = { ...next, l: clamp(next.l, 0, 1), c: Math.max(0, next.c || 0), h: Number.isFinite(next.h) ? next.h : 0 };
    setCurrent(safe);
    setHexText(typedHex ?? (culori.formatHex(safe) || BLACK_HEX));
    const out = formatOklchCss(safe);
    emitted.current.add(out);
    lastEmitted.current = out;
    onChange(out);
  };
  const fromHex = (text: string) => {
    const parsed = culori.oklch(text);
    if (parsed) commit(parsed, text);
  };
  const setChannel = (space: 'oklch' | 'rgb' | 'hsl', channel: string, value: number) => {
    const next =
      space === 'oklch' ? { ...current, [channel]: value } : culori.oklch(space === 'rgb' ? { ...rgb, mode: 'rgb', [channel]: value } : { ...hsl, mode: 'hsl', [channel]: value });
    if (next) commit(next);
  };

  const groups: { name: 'RGB' | 'HSL' | 'OKLCH'; channels: ChannelSpec[] }[] = [
    {
      name: 'RGB',
      channels: [
        { letter: 'R', value: Math.round(rgb.r * 255), max: 255, set: (v) => setChannel('rgb', 'r', v / 255) },
        { letter: 'G', value: Math.round(rgb.g * 255), max: 255, set: (v) => setChannel('rgb', 'g', v / 255) },
        { letter: 'B', value: Math.round(rgb.b * 255), max: 255, set: (v) => setChannel('rgb', 'b', v / 255) },
      ],
    },
    {
      name: 'HSL',
      channels: [
        { letter: 'H', value: Math.round(hsl.h || 0), max: 360, unit: 'degree', set: (v) => setChannel('hsl', 'h', v) },
        { letter: 'S', value: Math.round(hsl.s * 100), max: 100, unit: 'percent', set: (v) => setChannel('hsl', 's', v / 100) },
        { letter: 'L', value: Math.round(hsl.l * 100), max: 100, unit: 'percent', set: (v) => setChannel('hsl', 'l', v / 100) },
      ],
    },
    {
      name: 'OKLCH',
      channels: [
        { letter: 'L', value: Math.round(current.l * 100), max: 100, unit: 'percent', set: (v) => setChannel('oklch', 'l', v / 100) },
        { letter: 'C', value: current.c, max: 0.4, step: 0.01, set: (v) => setChannel('oklch', 'c', v) },
        { letter: 'H', value: Math.round(current.h || 0), max: 360, unit: 'degree', set: (v) => setChannel('oklch', 'h', v) },
      ],
    },
  ];

  return (
    <div data-slot="color-system" {...props} className={cn('abmex-ColorSystem', s('root'), className)}>
      {/* A labelled group gives react-colorful's two drag surfaces an accessible name. */}
      <div role="group" aria-label="Color picker" data-slot="color-system-picker" className={cn('abmex-ColorSystem-Picker', s('picker'))}>
        {/* Inline size: react-colorful injects an unlayered stylesheet (200 by 200 px) that beats any utility layer. */}
        <HexColorPicker color={hex} onChange={fromHex} style={PICKER_SIZE} />
      </div>
      <div className={cn(s('controls'))}>
        <TextField
          data-slot="color-system-hex"
          className={cn('abmex-ColorSystem-Hex', s('hex'))}
          unstyled={unstyled}
          id={`${id}-hex`}
          name={`${id}-hex`}
          value={hexText}
          onChange={(text) => {
            setHexText(text);
            fromHex(text);
          }}
        >
          <TextField.Label>HEX</TextField.Label>
          <TextField.Input spellCheck={false} />
        </TextField>
        {groups.map((group) => (
          <div key={group.name} role="group" aria-label={group.name} data-slot="color-system-group" className={cn('abmex-ColorSystem-Group', s('group'))}>
            <div aria-hidden="true" className={cn(s('groupLabel'))}>{group.name}</div>
            {group.channels.map((channel) => (
              <Channel key={channel.letter} id={id} group={group.name} unstyled={unstyled} styles={s} {...channel} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

interface ChannelSpec {
  letter: string;
  value: number;
  max: number;
  step?: number;
  unit?: 'percent' | 'degree';
  set: (value: number) => void;
}

function Channel({ id, group, letter, value, max, step = 1, unit, set, unstyled, styles: s }: ChannelSpec & {
  id: string;
  group: string;
  unstyled?: boolean;
  styles: (slot: keyof typeof styles) => string | undefined;
}) {
  // Guard non-finite and out-of-gamut values, and -0, before they reach the slider or the readout.
  const safe = normalizeChannelValue(value, 0, max);
  const shown = formatChannelDisplay(safe);
  // The group is in the name, so HSL Hue and OKLCH Hue read as distinct controls.
  const label = `${group} ${CHANNEL_NAMES[letter] ?? letter}`;
  return (
    <div data-slot="color-system-channel" className={cn('abmex-ColorSystem-Channel', s('channel'))}>
      <span aria-hidden="true" className={cn(s('channelLetter'))}>{letter}</span>
      <Slider
        aria-label={label}
        unstyled={unstyled}
        minValue={0}
        maxValue={max}
        step={step}
        value={safe}
        onChange={(next) => set(next as number)}
        formatOptions={unit ? { style: 'unit', unit, maximumFractionDigits: 2 } : { maximumFractionDigits: 2 }}
      >
        <Slider.Track>
          <Slider.Thumb name={`${id}-${group.toLowerCase()}-${letter.toLowerCase()}`} />
        </Slider.Track>
      </Slider>
      <span aria-hidden="true" className={cn(s('channelValue'))}>{shown}</span>
    </div>
  );
}
