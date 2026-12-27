import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ColorPicker as ColorPickerDocs } from '../../contract/__tests__/parts/Reexports';
import { Button } from '../Button/Button';
import { ColorArea } from '../ColorArea/ColorArea';
import { ColorField } from '../ColorField/ColorField';
import { ColorSlider } from '../ColorSlider/ColorSlider';
import { ColorSwatch } from '../ColorSwatch/ColorSwatch';
import { ColorThumb } from '../ColorThumb/ColorThumb';
import { Dialog, DialogTrigger } from '../Dialog/Dialog';
import { Popover } from '../Popover/Popover';
import { ColorPicker } from './index';

// ColorPicker renders no element: every ABMEX color component inside it edits the one color it
// holds. `defaultValue` is read on mount, so the story remounts the picker when the control changes.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorPicker',
  component: ColorPickerDocs,
  args: { children: undefined, defaultValue: 'hsl(210, 80%, 55%)', onChange: fn() },
  argTypes: { defaultValue: { control: 'text' }, value: { control: false }, children: { control: false } },
});

/** An area, a hue slider, a swatch and a hex field, all editing the picker's one color. */
export const Default = meta.story({
  render: (args) => (
    <ColorPicker key={String(args.defaultValue)} {...args}>
      <div className="flex max-w-64 flex-col gap-3">
        <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness">
          <ColorThumb />
        </ColorArea>
        <ColorSlider colorSpace="hsb" channel="hue" aria-label="Hue">
          <ColorSlider.Track>
            <ColorThumb className="top-1/2" />
          </ColorSlider.Track>
        </ColorSlider>
        <div className="flex items-center gap-2">
          <ColorSwatch />
          <ColorField aria-label="Hex color">
            <ColorField.Input />
          </ColorField>
        </div>
      </div>
    </ColorPicker>
  ),
});

/** The usual composition: a swatch button that opens the editing controls in a Popover. */
export const InPopover = meta.story({
  render: (args) => (
    <ColorPicker key={String(args.defaultValue)} {...args}>
      <DialogTrigger>
        <Button variant="outline">
          <ColorSwatch />
          Fill color
        </Button>
        <Popover placement="bottom start">
          <Dialog aria-label="Fill color" className="flex flex-col gap-3">
            <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness">
              <ColorThumb />
            </ColorArea>
            <ColorSlider colorSpace="hsb" channel="hue" aria-label="Hue">
              <ColorSlider.Track>
                <ColorThumb className="top-1/2" />
              </ColorSlider.Track>
            </ColorSlider>
            <ColorField aria-label="Hex color">
              <ColorField.Input />
            </ColorField>
          </Dialog>
        </Popover>
      </DialogTrigger>
    </ColorPicker>
  ),
});
