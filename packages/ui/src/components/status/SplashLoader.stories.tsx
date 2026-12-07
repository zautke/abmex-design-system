import preview from '@abmex/storybook/preview';
import { SplashLoader } from './SplashLoader';

const meta = preview.meta({
  title: 'ABMEX/Components/SplashLoader',
  component: SplashLoader,
  args: {},
  argTypes: { label: { control: 'text' } },
  // The loader fills its flex parent; give it a sized frame.
  render: args => (
    <div style={{ display: 'flex', width: '24rem', height: '20rem', border: '1px solid var(--border)' }}>
      <SplashLoader {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const CustomLabel = meta.story({ args: { label: 'Loading conversations…' } });
