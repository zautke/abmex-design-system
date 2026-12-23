// CardStack's geometry and motion as plain data and pure functions. Nothing here
// touches React; `playStep` is the only code that calls the Web Animations API.
//
// One step moves the stack forward by one card. Each card gets one animation per
// property (`translate`, `rotate`, `scale`, `opacity`), so every track keeps its
// own duration, delay and easing, and all of them run on the compositor. Every
// animation of a step is created in the same task, which is what makes the
// browser start them on the same frame.
import { durations, easings } from '@abmex/themes/motion';

/** A motion token as milliseconds. */
const ms = (name: keyof typeof durations): number => durations[name] * 1000;
/** A motion token as a CSS easing function. */
export const easing = (name: keyof typeof easings): string => `cubic-bezier(${easings[name].join(', ')})`;

/** Every named easing a track can take: the motion tokens plus the CSS keywords. */
export const easingNames: Record<string, string> = {
  linear: 'linear',
  'ease-in': 'ease-in',
  'ease-out': 'ease-out',
  'ease-in-out': 'ease-in-out',
  ...Object.fromEntries(Object.keys(easings).map((name) => [name, easing(name as keyof typeof easings)])),
};

export interface CardStackTrack {
  /** Milliseconds. */
  duration: number;
  /** Milliseconds from the start of the step. */
  delay: number;
  /** Any CSS easing function. */
  easing: string;
  /** Extra delay per card, for tracks that run on several cards in sequence. */
  stagger?: number;
}

/** The tracks of one step. `fadeOut` and `fadeIn` replace all the others under reduced motion. */
export interface CardStackMotion {
  /** The face card's path around the stack to the back. */
  travel: CardStackTrack;
  /** The face card scaling down to stack size. */
  shrink: CardStackTrack;
  /** The face card turning into the last card's angle, late in the step. */
  settle: CardStackTrack;
  /** The first stacked card moving up and scaling to face size. */
  promote: CardStackTrack;
  /** Every other stacked card moving one place forward. */
  advance: CardStackTrack;
  /** Every other stacked card turning into the angle of the card in front of it. */
  turn: CardStackTrack;
  fadeOut: CardStackTrack;
  fadeIn: CardStackTrack;
}

export interface CardStackGeometry {
  /** Pixels each stacked card sits to the side of the one in front. Negative stacks to the other side. */
  offsetX: number;
  /** Pixels each stacked card sits below the one in front. */
  offsetY: number;
  /** Pixels each stacked card sits behind the one in front. */
  depth: number;
  /** Degrees each stacked card turns from the one in front; the first stacked card has none. Negative is counterclockwise. */
  rotateStep: number;
  /** Scale of the face card; stacked cards are 1. */
  faceScale: number;
  /** Perspective distance in pixels. */
  perspective: number;
  /** How far the path bows sideways at its midpoint, as a fraction of the card's width. */
  bowX: number;
  /** How far the path bows down at its midpoint, as a fraction of the card's height. Negative lifts. */
  bowY: number;
  /** How far the path bows toward the viewer at its midpoint, in pixels. Negative pushes back. */
  bowZ: number;
  /** Stacked cards drawn behind the face card; the rest wait, hidden, at the back. */
  visible: number;
  /** Points sampled along the path. */
  samples: number;
}

export const defaultGeometry: CardStackGeometry = {
  offsetX: 14, offsetY: 6, depth: 40, rotateStep: 1.5, faceScale: 1.04, perspective: 1400,
  bowX: 0.85, bowY: -0.06, bowZ: 120, visible: 3, samples: 24,
};

export const defaultMotion: CardStackMotion = {
  travel: { duration: ms('slowest'), delay: 0, easing: easing('ease-in-out-cubic') },
  shrink: { duration: ms('slower'), delay: 0, easing: easing('ease-out-cubic') },
  settle: { duration: ms('toggle'), delay: ms('slower'), easing: easing('ease-out-quad') },
  promote: { duration: ms('slow'), delay: ms('base'), easing: easing('ease-out-back') },
  advance: { duration: ms('slow'), delay: ms('toggle'), easing: easing('ease'), stagger: ms('stagger') },
  turn: { duration: ms('slow'), delay: ms('toggle'), easing: easing('ease-out-cubic'), stagger: ms('stagger') },
  fadeOut: { duration: ms('essential'), delay: 0, easing: 'ease-out' },
  fadeIn: { duration: ms('essential'), delay: 0, easing: 'ease-in' },
};

export interface Pose { x: number; y: number; z: number; scale: number; rotate: number }

/**
 * Where the card in `slot` rests: 0 is the face, 1 the first card behind it.
 *
 * A card past the visible count takes the last visible card's place one step further back, so
 * that card covers it. It is hidden by position, never by opacity: an element with an opacity
 * below 1 needs its own render pass on the GPU, and the first such pass in a page cost 188 ms
 * (eight dropped frames) in the trace of 2026-12-22.
 */
export function slotPose(slot: number, g: CardStackGeometry): Pose {
  const k = Math.min(slot, g.visible);
  return {
    x: k * g.offsetX, y: k * g.offsetY, z: 0 - (slot > g.visible ? k + 1 : k) * g.depth,
    scale: slot === 0 ? g.faceScale : 1,
    rotate: k === 0 ? 0 : (k - 1) * g.rotateStep,
  };
}

/**
 * Whether a resting card is drawn at all. Cards that neither show nor move in the next step
 * (forward or back) are not drawn, so a long stack costs the GPU memory of a short one.
 */
export const slotDrawn = (slot: number, count: number, g: CardStackGeometry): boolean => slot <= g.visible + 1 || slot === count - 1;

/** A card's slot when the card at `index` is the face. */
export const slotOf = (item: number, index: number, count: number): number => (((item - index) % count) + count) % count;

export const translateOf = (p: Pick<Pose, 'x' | 'y' | 'z'>): string => `${round(p.x)}px ${round(p.y)}px ${round(p.z)}px`;
const round = (n: number): number => Math.round(n * 100) / 100;

/**
 * Half an ellipse from `from` to `to`, in the plane those two points span with the bow.
 * Sideways movement leads and depth follows, so the card clears the stack before it passes behind.
 */
export function travelPath(from: Pose, to: Pose, g: CardStackGeometry, width: number, height: number): Pick<Pose, 'x' | 'y' | 'z'>[] {
  const bow = { x: g.bowX * width * (g.offsetX < 0 ? -1 : 1), y: g.bowY * height, z: g.bowZ };
  const centre = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2, z: (from.z + to.z) / 2 };
  return Array.from({ length: g.samples + 1 }, (_, i) => {
    const angle = (Math.PI * i) / g.samples;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return {
      x: centre.x + (from.x - centre.x) * cos + bow.x * sin,
      y: centre.y + (from.y - centre.y) * cos + bow.y * sin,
      z: centre.z + (from.z - centre.z) * cos + bow.z * sin,
    };
  });
}

export interface Clip { item: number; property: 'translate' | 'rotate' | 'scale'; values: string[]; duration: number; delay: number; easing: string }

/** Every animation of the step that takes the face from `index` to `index + 1`, as data. */
export function stepClips(index: number, count: number, g: CardStackGeometry, m: CardStackMotion, width: number, height: number): Clip[] {
  const clips: Clip[] = [];
  const add = (item: number, property: Clip['property'], values: (string | number)[], track: CardStackTrack, order = 0) => {
    const [first, last] = [String(values[0]), String(values[values.length - 1])];
    if (first !== last || values.length > 2) clips.push({ item, property, values: values.map(String), duration: track.duration, delay: track.delay + (track.stagger ?? 0) * order, easing: track.easing });
  };
  for (let item = 0; item < count && count > 1; item++) {
    const slot = slotOf(item, index, count);
    const from = slotPose(slot, g);
    const to = slotPose(slot === 0 ? count - 1 : slot - 1, g);
    if (slot === 0) {
      add(item, 'translate', travelPath(from, to, g, width, height).map(translateOf), m.travel);
      add(item, 'scale', [from.scale, to.scale], m.shrink);
      add(item, 'rotate', [`${from.rotate}deg`, `${to.rotate}deg`], m.settle);
    } else {
      const [move, turn] = slot === 1 ? [m.promote, m.promote] : [m.advance, m.turn];
      add(item, 'translate', [translateOf(from), translateOf(to)], move, slot - 2);
      add(item, 'scale', [from.scale, to.scale], move, slot - 2);
      add(item, 'rotate', [`${from.rotate}deg`, `${to.rotate}deg`], turn, slot - 2);
    }
  }
  return clips;
}

/**
 * Play one step on the item elements. `direction` 1 goes from `index` to the next card;
 * -1 goes from `index` to the previous card by playing that card's forward step backwards.
 * The animations hold their end state; the caller commits the new index and then cancels them.
 */
export function playStep(items: HTMLElement[], index: number, direction: 1 | -1, g: CardStackGeometry, m: CardStackMotion, rate = 1): Animation[] {
  const count = items.length;
  const face = items[index];
  if (!face?.animate) return [];
  const clips = stepClips(direction === 1 ? index : slotOf(index, 1, count), count, g, m, face.offsetWidth, face.offsetHeight);
  const total = Math.max(0, ...clips.map((clip) => clip.delay + clip.duration));
  return clips.map((clip) => {
    const animation = items[clip.item]!.animate({ [clip.property]: clip.values }, {
      duration: clip.duration,
      delay: direction === 1 ? clip.delay : total - clip.delay - clip.duration,
      easing: clip.easing,
      direction: direction === 1 ? 'normal' : 'reverse',
      fill: 'both',
    });
    animation.playbackRate = rate;
    return animation;
  });
}

/**
 * Make the GPU build what a fade needs before the first real one: an element below full opacity
 * is drawn through its own render pass, and the first use of that pass in a page is slow. Two
 * frames at 99.9% opacity are not visible and pay that cost while the page is idle.
 */
export function primeFade(item: HTMLElement | undefined): void {
  item?.animate?.({ opacity: [0.999, 1] }, { duration: 34 });
}

/** One opacity animation, for the reduced-motion crossfade. */
export function playFade(item: HTMLElement | undefined, values: [number, number], track: CardStackTrack): Animation[] {
  return item?.animate ? [item.animate({ opacity: values }, { duration: track.duration, delay: track.delay, easing: track.easing, fill: 'both' })] : [];
}
