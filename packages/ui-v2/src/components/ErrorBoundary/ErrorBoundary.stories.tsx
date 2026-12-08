import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { Button } from '../Button/Button';
import { ErrorBoundary } from './ErrorBoundary';

function Boom(): never {
  throw new Error('Render failed');
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ErrorBoundary',
  component: ErrorBoundary,
  args: { unstyled: false },
  argTypes: { fallback: { control: false }, children: { control: false }, className: { control: false } },
});

export const DefaultFallback = meta.story({
  render: (args) => {
    const [broken, setBroken] = useState(false);
    return (
      <div className="flex flex-col items-start gap-2">
        <Button onPress={() => setBroken(true)}>Break the child</Button>
        <ErrorBoundary {...args}>{broken ? <Boom /> : <span>Child renders.</span>}</ErrorBoundary>
      </div>
    );
  },
});
