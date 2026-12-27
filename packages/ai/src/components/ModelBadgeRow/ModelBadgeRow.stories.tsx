import preview from '@abmex/storybook/preview';
import { ModelBadgeRow } from './ModelBadgeRow';

const meta = preview.meta({
  title: 'ABMEX/AI/Chat/ModelBadgeRow',
  component: ModelBadgeRow,
  args: { label: 'model-a' },
  argTypes: { label: { control: 'text' }, className: { control: 'text' }, ref: { control: false } },
  decorators: [Story => <ul className="m-0 flex max-w-xl list-none flex-col gap-2 p-0"><Story /></ul>],
});

export const Default = meta.story({});

export const LongLabel = meta.story({ args: { label: 'model-a · large context · reasoning high' } });

export const ModelSwitch = meta.story({
  render: () => (
    <>
      <ModelBadgeRow label="model-a" />
      <ModelBadgeRow label="model-b" />
    </>
  ),
});
