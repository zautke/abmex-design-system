import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Heading } from '../../components/Heading/Heading';
import { Separator } from '../../components/Separator/Separator';
import { Text } from '../../components/Text/Text';
import { Card } from '../Card/Card';
import { CardStack } from './CardStack';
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

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Lab/CardStack',
  component: CardStack,
  parameters: { layout: 'centered' },
  args: { 'aria-label': 'Tips', autoplayDelay: 5000, defaultPlaying: false, unstyled: false, onIndexChange: fn(), onPlayingChange: fn() },
  argTypes: { children: { control: false }, geometry: { control: 'object' }, motion: { control: 'object' }, labels: { control: false }, className: { control: false } },
  render: (args) => <div className="p-16"><CardStack {...args}>{cards(5)}</CardStack></div>,
});

export const Default = meta.story({});
export const Autoplay = meta.story({ args: { defaultPlaying: true, autoplayDelay: 2500 } });
/** `rotateStep` is signed: negative turns the stack counterclockwise, and a negative `offsetX` stacks to the other side. */
export const Counterclockwise = meta.story({ args: { geometry: { rotateStep: -2, offsetX: -14 } } });
export const TwoCards = meta.story({ render: (args) => <div className="p-16"><CardStack {...args}>{cards(2)}</CardStack></div> });
/** More cards than `visible`: the rest wait, hidden, at the back and fade in as they come forward. */
export const LongStack = meta.story({ render: (args) => <div className="p-16"><CardStack {...args}>{cards(6)}</CardStack></div> });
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
});
export const Unstyled = meta.story({ args: { unstyled: true } });

/** Every track's duration, delay, stagger and timing function, the geometry and the autoplay rest, live. */
export const MotionPanel = meta.story({
  parameters: { layout: 'fullscreen' },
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
});
