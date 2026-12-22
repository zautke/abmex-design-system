import preview from '@abmex/storybook/preview';
import { Button } from '../Button';
import { InlineAlert } from './InlineAlert';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/InlineAlert',
  component: InlineAlert,
  args: {
    tone: 'info',
    title: 'Embedding space changed',
    children: 'New searches use the bge-m3 space.',
    unstyled: false,
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'warning', 'danger'] },
    title: { control: 'text' },
    children: { control: 'text' },
    action: { control: false },
    className: { control: false },
    slotProps: { control: false },
  },
});

/** A notice in the flow of the page: a title, a message, and the tone's colour. */
export const Default = meta.story({});

/** A degraded result: the request was served, with less than was asked for. Announced politely (role="status"). */
export const Warning = meta.story({ args: { tone: 'warning', title: undefined, children: 'Embedder unavailable — showing keyword results.' } });

/** A failure with a way out: the action slot holds the caller's control. Announced at once (role="alert"). */
export const DangerWithAction = meta.story({
  args: { tone: 'danger', title: 'Search failed', children: 'HTTP 503', action: <Button variant="outline" size="sm">Retry</Button> },
});

/** Only a message. */
export const BodyOnly = meta.story({ args: { title: undefined } });
