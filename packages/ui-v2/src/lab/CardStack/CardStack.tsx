// CardStack (lab): an N-card stack in 3D with carousel controls. A compound with
// no RAC counterpart, so it owns its state in `useCardStack` and its own context
// carries that state to its parts (proposal G2).
//
// Standalone components it composes: Toolbar, IconButton, Glyph and PageDots for
// the controls; the cards are whatever the consumer passes (Card, or anything).
// Root-bound parts: Root (state and context), Stage (perspective, poses and the
// animation player) and Controls (the binding of the standalone controls to the
// stack's state). `<CardStack>{cards}</CardStack>` is Root + Stage + Controls.
import { Children, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { mergeRefs } from 'react-aria/mergeRefs';
import { tv } from 'tailwind-variants';
import { cn, createCompoundContext, mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';
import { Glyph, SquareGlyph } from '../../components/Glyph/Glyph';
import { IconButton } from '../../components/IconButton/IconButton';
import { Toolbar } from '../../components/Toolbar/Toolbar';
import { PageDots } from '../PageDots/PageDots';
import { defaultGeometry, defaultMotion, playFade, playStep, primeFade, slotDrawn, slotOf, slotPose, translateOf, type CardStackGeometry, type CardStackMotion } from './motion';

/** CardStack's look as a recipe, one function per part (OD-1). The `card-stack-*` utilities and variants are in card-stack.tailwind.css. */
export const cardStackVariants = tv({
  slots: {
    root: 'card-stack-root flex flex-col items-center gap-6',
    stage: 'card-stack-stage',
    item: 'card-stack-item card-stack-stacked:pointer-events-none',
    controls: 'gap-1',
    control: 'card-stack-control',
  },
});
const styles = cardStackVariants();

// ---------------------------------------------------------------- state

export interface UseCardStackOptions {
  /** Number of cards. */
  count: number;
  /** The face card, from 0 (controlled). */
  index?: number;
  /** @default 0 */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Whether the stack advances by itself (controlled). */
  playing?: boolean;
  /** @default false */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
}

export interface CardStackState {
  count: number;
  /** The card asked for. The stage catches up with it one step at a time. */
  index: number;
  playing: boolean;
  go: (index: number) => void;
  next: () => void;
  previous: () => void;
  setPlaying: (playing: boolean) => void;
}

function useControlled<T>(value: T | undefined, fallback: T, onChange?: (value: T) => void): [T, (value: T) => void] {
  const [own, setOwn] = useState(fallback);
  const current = value ?? own;
  const set = useCallback((next: T) => { setOwn(next); onChange?.(next); }, [onChange]);
  return [current, set];
}

/** CardStack's state without its DOM: use it to drive the stack from outside, or to drive something else. */
export function useCardStack(options: UseCardStackOptions): CardStackState {
  const { count } = options;
  const [raw, setIndex] = useControlled(options.index, options.defaultIndex ?? 0, options.onIndexChange);
  const [playing, setPlaying] = useControlled(options.playing, options.defaultPlaying ?? false, options.onPlayingChange);
  // Before the stage has reported its count the index passes through, so the first render (and the server's) shows the card asked for.
  const index = count > 0 ? slotOf(raw, 0, count) : raw;
  // The newest index asked for, so several requests in one frame add up instead of all starting from the rendered one.
  const asked = useRef(index);
  useEffect(() => { asked.current = index; }, [index]);
  const go = useCallback((next: number) => {
    if (count < 1) return;
    asked.current = slotOf(next, 0, count);
    setIndex(asked.current);
  }, [count, setIndex]);
  const next = useCallback(() => go(asked.current + 1), [go]);
  const previous = useCallback(() => go(asked.current - 1), [go]);
  return useMemo(() => ({ count, index, playing, go, setPlaying, next, previous }), [count, index, playing, go, setPlaying, next, previous]);
}

// ---------------------------------------------------------------- context

export interface CardStackLabels {
  previous: string;
  next: string;
  play: string;
  stop: string;
  /** Accessible name of the toolbar. */
  controls: string;
  /** Accessible name of the group of dots. */
  dots: string;
  /** Accessible name of one card's slide. */
  item: (position: number, count: number) => string;
  dot: (index: number, count: number) => string;
}

const defaultLabels: CardStackLabels = {
  previous: 'Previous card',
  next: 'Next card',
  play: 'Start rotation',
  stop: 'Stop rotation',
  controls: 'Cards',
  dots: 'Choose a card',
  item: (position, count) => `${position} of ${count}`,
  dot: (index) => `Go to card ${index + 1}`,
};

interface CardStackContextValue extends StyleContract {
  state: CardStackState;
  setCount: (count: number) => void;
  geometry: CardStackGeometry;
  motion: CardStackMotion;
  labels: CardStackLabels;
  /** Whether a step is on screen; set by the stage, read by the root for autoplay. */
  busy: RefObject<boolean>;
  onSettle: () => void;
}

const [CardStackContext, usePart] = createCompoundContext<CardStackContextValue>('CardStack');
// The stage's own count, for the root that was given no `count`.
const NoCount = createContext(false);

// ---------------------------------------------------------------- root

export interface CardStackOwnProps extends StyleContract {
  /** Milliseconds a card stays the face while playing. @default 5000 */
  autoplayDelay?: number;
  /** Overrides merged over the default geometry. */
  geometry?: Partial<CardStackGeometry>;
  /** Overrides merged over the default motion, track by track. */
  motion?: { [K in keyof CardStackMotion]?: Partial<CardStackMotion[K]> };
  /** Default English text, replaceable. */
  labels?: Partial<CardStackLabels>;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { CardStack?: CardStackOwnProps }
}

export interface CardStackRootProps extends Omit<HTMLAttributes<HTMLElement>, 'children'>, CardStackOwnProps, Omit<UseCardStackOptions, 'count'> {
  /** Number of cards. Leave it out and the stage counts its children. */
  count?: number;
  /** Classes added after the identity class `abmex-CardStack` and the default classes (dropped by `unstyled`). */
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

function Root(input: CardStackRootProps) {
  const {
    count: countProp, index, defaultIndex, onIndexChange, playing, defaultPlaying, onPlayingChange,
    autoplayDelay = 5000, geometry, motion, labels, unstyled, className, children, ...props
  } = useDefaults('CardStack', input);
  const [counted, setCount] = useState(0);
  const state = useCardStack({ count: countProp ?? counted, index, defaultIndex, onIndexChange, playing, defaultPlaying, onPlayingChange });
  // Pointer and focus hold autoplay independently: leaving with the pointer must not release a hold that focus still has.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused;
  const [settled, setSettled] = useState(0);
  const busy = useRef(false);

  const mergedGeometry = useMemo(() => ({ ...defaultGeometry, ...geometry }), [geometry]);
  const mergedMotion = useMemo(() => {
    const out = { ...defaultMotion };
    for (const key of Object.keys(out) as (keyof CardStackMotion)[]) out[key] = { ...out[key], ...motion?.[key] };
    return out;
  }, [motion]);
  const mergedLabels = useMemo(() => ({ ...defaultLabels, ...labels }), [labels]);

  // Autoplay: one timer per rest. It restarts when the stage settles, and stops while the pointer or focus is inside.
  const { next } = state;
  useEffect(() => {
    if (!state.playing || held || state.count < 2 || busy.current) return;
    const timer = setTimeout(next, autoplayDelay);
    return () => clearTimeout(timer);
  }, [state.playing, held, state.count, autoplayDelay, next, settled]);

  const value = useMemo<CardStackContextValue>(() => ({
    state, setCount, geometry: mergedGeometry, motion: mergedMotion, labels: mergedLabels, unstyled, busy,
    onSettle: () => setSettled((n) => n + 1),
  }), [state, mergedGeometry, mergedMotion, mergedLabels, unstyled]);

  return (
    <CardStackContext value={value}>
      <NoCount value={countProp === undefined}>
        <section
          aria-roledescription="carousel"
          {...props}
          data-slot="card-stack"
          data-playing={state.playing || undefined}
          onPointerEnter={(event) => { setHovered(true); props.onPointerEnter?.(event); }}
          onPointerLeave={(event) => { setHovered(false); props.onPointerLeave?.(event); }}
          onFocus={(event) => { setFocused(true); props.onFocus?.(event); }}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); props.onBlur?.(event); }}
          className={mergeClassName(className, unstyled, 'abmex-CardStack', styles.root())}
        >
          {children}
        </section>
      </NoCount>
    </CardStackContext>
  );
}

// ---------------------------------------------------------------- stage

export interface CardStackStageProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  className?: string;
  /** Classes for the element that wraps each card and carries its pose. */
  itemClassName?: string;
  /** The cards, one child each. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function Stage({ className, itemClassName, children, style, ref, ...props }: CardStackStageProps) {
  const { state, setCount, geometry, motion, labels, unstyled, busy, onSettle } = usePart('Stage');
  const counts = useContext(NoCount);
  const cards = Children.toArray(children);
  const count = cards.length;
  useEffect(() => { if (counts) setCount(count); }, [counts, count, setCount]);

  // `shown` is the card drawn as the face. It follows state.index one step at a time.
  const [shown, setShown] = useState(() => (count > 0 ? slotOf(state.index, 0, count) : 0));
  const stage = useRef<HTMLDivElement | null>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  // `data-animating` is written straight to the element: as React state it cost a render of every card at each end of a step.
  const setAnimating = (on: boolean) => { stage.current?.toggleAttribute('data-animating', on); };
  const running = useRef<Animation[]>([]);
  const live = useRef({ target: state.index, shown, geometry, motion, count });
  live.current = { target: state.index, shown: Math.min(shown, Math.max(count - 1, 0)), geometry, motion, count };

  const run = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setAnimating(true);
    try {
      for (;;) {
        const { target, shown: from, geometry: g, motion: m, count: n } = live.current;
        if (target === from || n < 2) break;
        const els = items.current.slice(0, n).filter((el): el is HTMLDivElement => el !== null);
        const forward = slotOf(target, from, n);
        const direction = forward <= n - forward ? 1 : -1;
        const left = direction === 1 ? forward : n - forward;
        let to = slotOf(from + direction, 0, n);
        if (reducedMotion()) {
          // No travel and no turn: the face fades out, the target fades in.
          to = target;
          running.current = playFade(els[from], [1, 0], m.fadeOut);
          await Promise.all(running.current.map((animation) => animation.finished));
          flushSync(() => setShown(to));
          running.current.forEach((animation) => animation.cancel());
          running.current = playFade(els[to], [0, 1], m.fadeIn);
        } else {
          // Several cards to go: the same step, faster, so a jump keeps the stack's order visible.
          running.current = playStep(els, from, direction, g, m, Math.min(left, 4));
        }
        await Promise.all(running.current.map((animation) => animation.finished));
        // Commit the new poses before dropping the animations that hold them, so no frame shows the old ones.
        flushSync(() => setShown(to));
        running.current.forEach((animation) => animation.cancel());
        running.current = [];
        live.current.shown = to;
      }
    } catch {
      // Cancelled (unmount): nothing to commit.
    } finally {
      busy.current = false;
      setAnimating(false);
      onSettle();
    }
  }, [busy, onSettle]);

  useEffect(() => { if (state.index !== shown) void run(); }, [state.index, shown, run]);
  useEffect(() => () => { running.current.forEach((animation) => animation.cancel()); }, []);
  // Rehearse while the page is idle, so the first press only has to play. On a machine that had
  // never run the page, the first step spent 64 ms in one main-thread task and dropped 15 frames
  // (adagio, 2026-12-22): building the step and creating its animations for the first time. Here
  // the same animations are created and cancelled in one task, before any frame, so nothing moves.
  // The fade used under reduced motion is primed too (see primeFade).
  useEffect(() => {
    const idle = typeof requestIdleCallback === 'function' ? requestIdleCallback : (run: () => void) => setTimeout(run, 200);
    const id = idle(() => {
      const { shown: from, geometry: g, motion: m, count: n } = live.current;
      const els = items.current.slice(0, n).filter((el): el is HTMLDivElement => el !== null);
      if (!busy.current && n > 1) for (const direction of [1, -1] as const) playStep(els, from, direction, g, m).forEach((animation) => animation.cancel());
      primeFade(els[from]);
    });
    return () => { (typeof cancelIdleCallback === 'function' ? cancelIdleCallback : clearTimeout)(id as number); };
  }, []);

  // Cards swing outside the root. The root clips them on the inline axis, with a margin that reaches the viewport's
  // inline-end edge and no further: anything inside the clip margin counts toward the page's scrollable width.
  // ponytail: measured against the viewport on resize only; a scroll container in between, or a root that moves
  // without a resize, needs its own clip (overflow-x: clip on that container).
  useEffect(() => {
    const root = stage.current?.closest<HTMLElement>('[data-slot="card-stack"]');
    if (!root || typeof ResizeObserver !== 'function') return;
    const fit = () => {
      const box = root.getBoundingClientRect();
      // Only the inline-end side can add scrollable width, so that side alone sets the margin.
      const end = getComputedStyle(root).direction === 'rtl' ? box.left : document.documentElement.clientWidth - box.right;
      const room = Math.max(0, Math.floor(end));
      root.style.setProperty('--card-stack-clip', `${room}px`);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    observer.observe(document.documentElement);
    fit();
    return () => observer.disconnect();
  }, []);

  const face = Math.min(shown, Math.max(count - 1, 0));
  return (
    <div
      aria-live={state.playing ? 'off' : 'polite'}
      {...props}
      ref={mergeRefs(stage, ref)}
      data-slot="card-stack-stage"
      style={{ perspective: `${geometry.perspective}px`, ...style }}
      className={mergeClassName(className, unstyled, 'abmex-CardStack-Stage', styles.stage())}
    >
      {cards.map((card, i) => {
        const slot = slotOf(i, face, count);
        const pose = slotPose(slot, geometry);
        const posed: CSSProperties = { translate: translateOf(pose), rotate: `${pose.rotate}deg`, scale: pose.scale, visibility: slotDrawn(slot, count, geometry) ? undefined : 'hidden' };
        return (
          <div
            key={(card as { key?: string | null }).key ?? i}
            ref={(el) => { items.current[i] = el; }}
            role="group"
            aria-roledescription="slide"
            aria-label={labels.item(i + 1, count)}
            inert={slot !== 0}
            data-slot="card-stack-item"
            data-position={slot === 0 ? 'face' : 'stacked'}
            style={posed}
            className={cn('abmex-CardStack-Item', !unstyled && styles.item(), itemClassName)}
          >
            {card}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- controls

export interface CardStackControlsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  className?: string;
  /** Classes for the three buttons, merged after the defaults: the place to change their radius. */
  controlClassName?: string;
  /** Classes for every dot. */
  dotClassName?: string;
  ref?: Ref<HTMLDivElement>;
}

function Controls({ className, controlClassName, dotClassName, ...props }: CardStackControlsProps) {
  const { state, labels, unstyled } = usePart('Controls');
  const control = cn(!unstyled && styles.control(), controlClassName);
  return (
    <Toolbar aria-label={labels.controls} {...props} data-slot="card-stack-controls" unstyled={unstyled} className={cn('abmex-CardStack-Controls', !unstyled && styles.controls(), className)}>
      <IconButton data-slot="card-stack-previous" label={labels.previous} icon={<Glyph><path d="m15 18-6-6 6-6" /></Glyph>} unstyled={unstyled} className={control} onPress={state.previous} />
      <PageDots aria-label={labels.dots} count={state.count} index={state.index} onIndexChange={state.go} dotLabel={labels.dot} unstyled={unstyled} dotClassName={dotClassName} />
      <IconButton
        data-slot="card-stack-play-toggle"
        label={state.playing ? labels.stop : labels.play}
        icon={state.playing ? <SquareGlyph fill="currentColor" /> : <Glyph fill="currentColor"><path d="M8 5v14l11-7z" /></Glyph>}
        unstyled={unstyled}
        className={control}
        onPress={() => state.setPlaying(!state.playing)}
      />
      <IconButton data-slot="card-stack-next" label={labels.next} icon={<Glyph><path d="m9 18 6-6-6-6" /></Glyph>} unstyled={unstyled} className={control} onPress={state.next} />
    </Toolbar>
  );
}

// ---------------------------------------------------------------- default form

export interface CardStackProps extends CardStackRootProps {
  /** The cards, one child each. For another layout, compose `CardStack.Root`, `CardStack.Stage` and `CardStack.Controls`. */
  children?: ReactNode;
}

function CardStackDefault({ children, ...props }: CardStackProps) {
  return (
    <Root {...props}>
      <Stage>{children}</Stage>
      <Controls />
    </Root>
  );
}

Root.displayName = 'CardStack.Root';
Stage.displayName = 'CardStack.Stage';
Controls.displayName = 'CardStack.Controls';
CardStackDefault.displayName = 'CardStack';

export const CardStack = Object.assign(CardStackDefault, { Root, Stage, Controls });
