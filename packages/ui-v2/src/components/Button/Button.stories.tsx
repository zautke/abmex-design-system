import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button, buttonVariants } from './Button';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Button',
  component: Button,
  args: { children: 'Save', variant: 'solid', size: 'md', unstyled: false, isDisabled: false, isPending: false, onPress: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: 'text' },
    className: { control: false },
    style: { control: false },
    render: { control: false },
  },
});

export const Default = meta.story({});

export const Variants = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)' }}>
      {(['solid', 'outline', 'ghost', 'danger'] as const).map((variant) => <Button key={variant} {...args} variant={variant}>{variant}</Button>)}
    </div>
  ),
});

export const Sizes = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)', alignItems: 'center' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => <Button key={size} {...args} size={size}>Size {size}</Button>)}
    </div>
  ),
});

export const Disabled = meta.story({ args: { isDisabled: true, children: 'Unavailable' } });

export const Unstyled = meta.story({ args: { unstyled: true, children: 'No ABMEX classes' } });

/** RAC's `render` replaces the element; it must still be a <button>. */
export const RenderProp = meta.story({
  args: { children: 'Rendered by the consumer' },
  render: (args) => <Button {...args} render={(domProps, { isPressed }) => <button {...domProps} data-pressed-by-render={isPressed || undefined} />} />,
});

/** The recipe puts Button's look on a real link: link semantics, Button appearance (OD-1). */
export const RecipeOnLink = meta.story({
  render: (args) => (
    <a href="#recipe" className={buttonVariants({ variant: args.variant, size: args.size })}>
      A link styled by buttonVariants()
    </a>
  ),
});
