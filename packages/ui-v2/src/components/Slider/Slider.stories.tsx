import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Slider } from './Slider';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Slider',
  component: Slider,
  args: { defaultValue: 40, minValue: 0, maxValue: 100, step: 1, isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Slider {...args} className="max-w-80">
      <Slider.Label>Volume</Slider.Label>
      <Slider.Output />
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb />
      </Slider.Track>
    </Slider>
  ),
});

export const Default = meta.story({});
/** Vertical: the rail, fill and thumb follow the vertical axis. */
export const Vertical = meta.story({ args: { orientation: 'vertical' } });
/** Second composition: a range with two thumbs and no fill. */
export const Range = meta.story({
  render: (args) => (
    <Slider {...args} defaultValue={[20, 60]} className="max-w-80">
      <Slider.Label>Price</Slider.Label>
      <Slider.Output />
      <Slider.Track>
        <Slider.Thumb index={0} />
        <Slider.Thumb index={1} />
      </Slider.Track>
    </Slider>
  ),
});
