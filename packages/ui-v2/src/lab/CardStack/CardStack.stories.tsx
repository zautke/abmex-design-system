import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../../components/Button/Button';
import { Heading } from '../../components/Heading/Heading';
import { Separator } from '../../components/Separator/Separator';
import { Text } from '../../components/Text/Text';
import { Card } from '../Card/Card';
import { CardStack, useCardStack } from './CardStack';
import { CardStackMotionPanel, defaultCardStackSettings } from './CardStackMotionPanel';

const tips = [
  { n: 11, chapter: 'Awareness', title: 'Five things Desktop does that the CLI does not', body: 'Same assistant, different interface. For product managers and designers.' },
  { n: 12, chapter: 'Awareness', title: 'Name the session before you start', body: 'A named session is one you can find again, and one a peer can address.' },
  { n: 13, chapter: 'Habits', title: 'Ask for the plan, then the change', body: 'Reading a plan takes a minute. Undoing the wrong change takes an afternoon.' },
  { n: 14, chapter: 'Habits', title: 'Keep the failing test', body: 'A test that failed once is the cheapest guard against the same mistake.' },
  { n: 15, chapter: 'Review', title: 'Read the diff, not the summary', body: 'The summary says what was meant. The diff says what was done.' },
  { n: 16, chapter: 'Review', title: 'One change per request', body: 'Small requests are easy to check and easy to take back.' },
];

const cards = (count: number) => tips.slice(0, count).map((tip, i) => (
  <Card key={tip.n} as="article" padding="lg" gap="md" className="aspect-square w-96 max-w-full">
    <Text className="font-mono text-display-xl">#{tip.n}</Text>
    <Text className="font-mono text-mono-sm tracking-widest text-fg-muted uppercase">Chap. {tip.chapter}</Text>
    <Heading level={3}>{tip.title}</Heading>
    <Text className="text-fg-muted">{tip.body}</Text>
    <Separator className="mt-auto" />
    <Text className="font-mono text-mono-sm text-fg-muted">{tips.length} tips · p. {i + 1}</Text>
  </Card>
));

/** Waits for the card at `position` (from 1) to be the face; a step takes about a second. */
const expectFace = (canvas: { getByRole: (role: string, options: { name: string }) => HTMLElement }, name: string) =>
  waitFor(() => expect(canvas.getByRole('group', { name })).toHaveAttribute('data-position', 'face'), { timeout: 6000 });

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Lab/CardStack',
  component: CardStack,
  parameters: { layout: 'centered' },
  args: { 'aria-label': 'Tips', autoplayDelay: 5000, defaultPlaying: false, unstyled: false, onIndexChange: fn(), onPlayingChange: fn() },
  argTypes: { children: { control: false }, geometry: { control: 'object' }, motion: { control: 'object' }, labels: { control: false }, className: { control: false } },
  render: (args) => <div className="p-16"><CardStack {...args}>{cards(5)}</CardStack></div>,
});

/** The buttons and dots move the stack one step at a time; Enter and Space press the focused control. */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next card' }));
    await expect(args.onIndexChange).toHaveBeenLastCalledWith(1);
    await expectFace(canvas, '2 of 5');
    canvas.getByRole('button', { name: 'Previous card' }).focus();
    await userEvent.keyboard('{Enter}');
    await expectFace(canvas, '1 of 5');
    await userEvent.click(canvas.getByRole('radio', { name: 'Go to card 3' }));
    await expectFace(canvas, '3 of 5');
    await userEvent.click(canvas.getByRole('radio', { name: 'Go to card 1' }));
    await expectFace(canvas, '1 of 5');
  },
});
/** `defaultIndex` picks the face card of an uncontrolled stack: it is there on the first render, with no step. */
export const DefaultIndex = meta.story({
  args: { defaultIndex: 2 },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('group', { name: '3 of 5' })).toHaveAttribute('data-position', 'face');
    await expect(canvas.getByRole('radio', { name: 'Go to card 3' })).toBeChecked();
    await expect(args.onIndexChange).not.toHaveBeenCalled();
  },
});
/** Advances by itself, and rests while the pointer or focus is inside. */
export const Autoplay = meta.story({
  args: { defaultPlaying: true, autoplayDelay: 2500 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Stop rotation' })).toBeVisible();
    await expectFace(canvas, '2 of 5');
  },
});
/** `labels` replaces every default English text: the toolbar, the group of dots, the buttons, dots and slides. */
export const TranslatedLabels = meta.story({
  args: {
    'aria-label': 'Tipps',
    labels: { previous: 'Vorherige Karte', next: 'Nächste Karte', play: 'Rotation starten', stop: 'Rotation anhalten', controls: 'Karten', dots: 'Karte wählen', item: (position, count) => `${position} von ${count}`, dot: (index) => `Zu Karte ${index + 1}` },
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('toolbar', { name: 'Karten' })).toBeVisible();
    await expect(canvas.getByRole('radiogroup', { name: 'Karte wählen' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Nächste Karte' }));
    await expectFace(canvas, '2 von 5');
    await userEvent.click(canvas.getByRole('button', { name: 'Rotation starten' }));
    await expect(canvas.getByRole('button', { name: 'Rotation anhalten' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Rotation anhalten' }));
  },
});
/** `rotateStep` is signed: negative turns the stack counterclockwise, and a negative `offsetX` stacks to the other side. */
export const Counterclockwise = meta.story({ args: { geometry: { rotateStep: -2, offsetX: -14 } } });
export const TwoCards = meta.story({ render: (args) => <div className="p-16"><CardStack {...args}>{cards(2)}</CardStack></div> });
/** More cards than `visible`: the rest wait, hidden, at the back and fade in as they come forward. */
export const LongStack = meta.story({
  // The rendered JSX of six cards runs past a screenful; the story's own source is the code to read.
  parameters: { docs: { source: { type: 'code' } } },
  render: (args) => <div className="p-16"><CardStack {...args}>{cards(6)}</CardStack></div>,
});
/** Any element can be a card; nothing here uses Card. */
export const PlainChildren = meta.story({
  render: (args) => (
    <div className="p-16">
      <CardStack {...args}>
        {['One', 'Two', 'Three', 'Four'].map((word) => <div key={word} className="grid size-64 place-items-center rounded-field border border-border bg-surface-2 text-display-lg">{word}</div>)}
      </CardStack>
    </div>
  ),
});
/** The controls' radius is one class: `controlClassName` replaces the default full round. */
export const SquareControls = meta.story({
  render: (args) => (
    <div className="p-16">
      <CardStack.Root {...args}>
        <CardStack.Stage>{cards(4)}</CardStack.Stage>
        <CardStack.Controls controlClassName="rounded-base" dotClassName="after:rounded-none" />
      </CardStack.Root>
    </div>
  ),
});
/** Explicit composition: the controls above the stage, and state owned by the story. */
export const Controlled = meta.story({
  render: function Render(args) {
    const [index, setIndex] = useState(2);
    return (
      <div className="flex flex-col items-center gap-4 p-16">
        <Text className="font-mono text-mono-sm">index = {index}</Text>
        <CardStack.Root {...args} index={index} onIndexChange={setIndex} className="flex-col-reverse">
          <CardStack.Stage>{cards(5)}</CardStack.Stage>
          <CardStack.Controls />
        </CardStack.Root>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expectFace(canvas, '3 of 5');
    await userEvent.click(canvas.getByRole('button', { name: 'Next card' }));
    await expect(canvas.getByText('index = 3')).toBeVisible();
    await expectFace(canvas, '4 of 5');
  },
});
/** `useCardStack` is the stack's state without its DOM: use it to drive something else. Here, one line of text. */
export const Hook = meta.story({
  name: 'useCardStack',
  args: { count: tips.length },
  argTypes: { count: { control: { type: 'number', min: 1, max: 6 } } },
  parameters: { controls: { include: ['count'] } },
  render: function Render(args) {
    const state = useCardStack({ count: args.count ?? tips.length, onIndexChange: args.onIndexChange });
    return (
      <div className="flex flex-col items-center gap-4 p-16">
        <Text aria-live="polite">Tip #{tips[state.index]!.n}: {tips[state.index]!.title}</Text>
        <div className="flex gap-2">
          <Button variant="outline" onPress={state.previous}>Previous tip</Button>
          <Button variant="outline" onPress={state.next}>Next tip</Button>
        </div>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Previous tip' }));
    await expect(canvas.getByText(/^Tip #16:/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Next tip' }));
    await expect(canvas.getByText(/^Tip #11:/)).toBeVisible();
  },
});
/** `unstyled` drops the layout with the look: the cards flow in a column until the consumer's classes stack them. */
export const Unstyled = meta.story({ args: { unstyled: true } });

/** Every track's duration, delay, stagger and timing function, the geometry and the autoplay rest, live. */
export const MotionPanel = meta.story({
  parameters: { layout: 'fullscreen', docs: { source: { type: 'code' } } },
  render: function Render(args) {
    const [settings, setSettings] = useState(defaultCardStackSettings);
    return (
      <div className="grid min-h-screen grid-cols-[1fr_22rem] gap-8 p-8">
        <div className="grid place-items-center">
          <CardStack {...args} geometry={settings.geometry} motion={settings.motion} autoplayDelay={settings.autoplayDelay}>{cards(5)}</CardStack>
        </div>
        <CardStackMotionPanel value={settings} onValueChange={setSettings} className="max-h-screen overflow-y-auto" />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Geometry' }));
    const turn = () => canvas.getByRole('textbox', { name: 'Turn per card (deg)' });
    await userEvent.clear(turn());
    await userEvent.type(turn(), '3{Enter}');
    await expect(turn()).toHaveValue('3');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset to defaults' }));
    await expect(turn()).toHaveValue('1.5');
  },
});
