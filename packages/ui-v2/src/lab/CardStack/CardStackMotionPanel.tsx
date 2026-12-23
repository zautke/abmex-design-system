// CardStackMotionPanel (lab): a control panel over CardStack's geometry and motion.
// A standalone controlled component: it edits a settings object and knows nothing
// about a CardStack instance, so it is imported only where tuning is wanted.
// It is generated from the settings themselves: a new track or geometry field gets
// its controls with no change here. Composes Disclosure, NumberField, Select,
// ListBox, TextField and Button.
import { useId } from 'react';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Button } from '../../components/Button/Button';
import { Disclosure } from '../../components/Disclosure/Disclosure';
import { ListBox } from '../../components/ListBox/ListBox';
import { NumberField } from '../../components/NumberField/NumberField';
import { Select } from '../../components/Select/Select';
import { TextField } from '../../components/TextField/TextField';
import { defaultGeometry, defaultMotion, easingNames, type CardStackGeometry, type CardStackMotion, type CardStackTrack } from './motion';

export interface CardStackSettings {
  geometry: CardStackGeometry;
  motion: CardStackMotion;
  /** Milliseconds a card stays the face while playing. */
  autoplayDelay: number;
}

export const defaultCardStackSettings: CardStackSettings = { geometry: defaultGeometry, motion: defaultMotion, autoplayDelay: 5000 };

/** CardStackMotionPanel's look as a recipe, one function per part (OD-1). */
export const cardStackMotionPanelVariants = tv({
  slots: {
    root: 'flex flex-col gap-2 text-sm text-fg',
    group: 'grid grid-cols-2 gap-x-3 gap-y-2 pt-2 pb-3',
    wide: 'col-span-2',
    actions: 'flex justify-end pt-2',
  },
});
const styles = cardStackMotionPanelVariants();

const CUSTOM = 'custom';
const easingOptions = [...Object.keys(easingNames).map((id) => ({ id, name: id })), { id: CUSTOM, name: 'custom' }];
const nameOf = (value: string): string => Object.keys(easingNames).find((name) => easingNames[name] === value) ?? CUSTOM;

const trackLabels: Record<keyof CardStackMotion, string> = {
  travel: 'Travel: face card around the stack',
  shrink: 'Shrink: face card to stack size',
  settle: 'Settle: face card into the last angle',
  promote: 'Promote: next card to the face',
  advance: 'Advance: stacked cards forward',
  turn: 'Turn: stacked cards into the angle ahead',
  fadeOut: 'Reduced motion: fade out',
  fadeIn: 'Reduced motion: fade in',
};

const geometryFields: Record<keyof CardStackGeometry, { label: string; step: number; min?: number }> = {
  offsetX: { label: 'Offset sideways (px)', step: 1 },
  offsetY: { label: 'Offset down (px)', step: 1 },
  depth: { label: 'Depth per card (px)', step: 5, min: 0 },
  rotateStep: { label: 'Turn per card (deg)', step: 0.25 },
  faceScale: { label: 'Face scale', step: 0.01, min: 0.5 },
  perspective: { label: 'Perspective (px)', step: 50, min: 100 },
  bowX: { label: 'Path bow sideways (card widths)', step: 0.05 },
  bowY: { label: 'Path bow down (card heights)', step: 0.01 },
  bowZ: { label: 'Path bow toward viewer (px)', step: 10 },
  visible: { label: 'Stacked cards shown', step: 1, min: 1 },
  samples: { label: 'Path samples', step: 2, min: 2 },
};

export type CardStackMotionPanelOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { CardStackMotionPanel?: CardStackMotionPanelOwnProps }
}

export interface CardStackMotionPanelProps extends CardStackMotionPanelOwnProps {
  value: CardStackSettings;
  onValueChange: (value: CardStackSettings) => void;
  /** What Reset restores. @default defaultCardStackSettings */
  defaults?: CardStackSettings;
  className?: string;
}

function Number({ label, value, onChange, step = 10, min }: { label: string; value: number; onChange: (value: number) => void; step?: number; min?: number }) {
  return (
    <NumberField value={value} step={step} minValue={min} onChange={(next) => { if (!globalThis.Number.isNaN(next)) onChange(next); }}>
      <NumberField.Label>{label}</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField>
  );
}

function Track({ track, onChange }: { track: CardStackTrack; onChange: (track: CardStackTrack) => void }) {
  const selected = nameOf(track.easing);
  return (
    <div className={styles.group()}>
      <Number label="Duration (ms)" value={track.duration} min={0} onChange={(duration) => onChange({ ...track, duration })} />
      <Number label="Delay (ms)" value={track.delay} min={0} onChange={(delay) => onChange({ ...track, delay })} />
      {track.stagger !== undefined && <Number label="Stagger per card (ms)" value={track.stagger} step={5} min={0} onChange={(stagger) => onChange({ ...track, stagger })} />}
      <Select className={styles.wide()} selectedKey={selected} onSelectionChange={(key) => { if (key !== null && key !== CUSTOM) onChange({ ...track, easing: easingNames[String(key)]! }); }}>
        <Select.Label>Timing function</Select.Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <Select.ListBox items={easingOptions}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</Select.ListBox>
        </Select.Popover>
      </Select>
      <TextField className={styles.wide()} value={track.easing} onChange={(easing) => onChange({ ...track, easing })}>
        <TextField.Label>Timing function as CSS</TextField.Label>
        <TextField.Input />
      </TextField>
    </div>
  );
}

export function CardStackMotionPanel(input: CardStackMotionPanelProps) {
  const { value, onValueChange, defaults = defaultCardStackSettings, unstyled, className } = useDefaults('CardStackMotionPanel', input);
  const heading = useId();
  return (
    <section data-slot="card-stack-motion-panel" aria-labelledby={heading} className={cn('abmex-CardStackMotionPanel', !unstyled && styles.root(), className)}>
      <h3 id={heading} className={unstyled ? undefined : 'text-base font-medium'}>Card stack motion</h3>
      {(Object.keys(value.motion) as (keyof CardStackMotion)[]).map((name) => (
        <Disclosure key={name}>
          <Disclosure.Heading>
            <Disclosure.Trigger>{trackLabels[name]}<Disclosure.Indicator /></Disclosure.Trigger>
          </Disclosure.Heading>
          <Disclosure.Panel>
            <Track track={value.motion[name]} onChange={(track) => onValueChange({ ...value, motion: { ...value.motion, [name]: track } })} />
          </Disclosure.Panel>
        </Disclosure>
      ))}
      <Disclosure>
        <Disclosure.Heading>
          <Disclosure.Trigger>Geometry<Disclosure.Indicator /></Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>
          <div className={styles.group()}>
            {(Object.keys(value.geometry) as (keyof CardStackGeometry)[]).map((name) => (
              <Number key={name} label={geometryFields[name].label} step={geometryFields[name].step} min={geometryFields[name].min} value={value.geometry[name]} onChange={(next) => onValueChange({ ...value, geometry: { ...value.geometry, [name]: next } })} />
            ))}
          </div>
        </Disclosure.Panel>
      </Disclosure>
      <Disclosure>
        <Disclosure.Heading>
          <Disclosure.Trigger>Autoplay<Disclosure.Indicator /></Disclosure.Trigger>
        </Disclosure.Heading>
        <Disclosure.Panel>
          <div className={styles.group()}>
            <Number label="Rest per card (ms)" step={250} min={0} value={value.autoplayDelay} onChange={(autoplayDelay) => onValueChange({ ...value, autoplayDelay })} />
          </div>
        </Disclosure.Panel>
      </Disclosure>
      <div className={styles.actions()}>
        <Button variant="outline" size="sm" onPress={() => onValueChange(defaults)}>Reset to defaults</Button>
      </div>
    </section>
  );
}
