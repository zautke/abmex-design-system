import preview from '@abmex/storybook/preview';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { CodeBlockCopyButton } from '../../contract/__tests__/parts/CodeBlock';
import { CodeBlock } from './CodeBlock';

// CodeBlock.CopyButton renders only inside CodeBlock; the controls drive it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/CodeBlock/CopyButton',
  component: CodeBlockCopyButton,
  args: { onCopy: fn(async () => {}) },
  argTypes: { className: { control: 'text' }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <CodeBlock language="ts" copyVisibility="always" value="const total = 12345678901234567890n;">
      <CodeBlock.CopyButton {...args} />
    </CodeBlock>
  ),
});

export const Default = meta.story({
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Copy ts code' });
    const mark = (name: string) => button.querySelector<SVGElement>(`svg[data-shown]`)!.innerHTML === shapes[name];
    const shapes: Record<string, string> = Object.fromEntries([...button.querySelectorAll('svg')].map((svg, i) => [['copy', 'check', 'cross'][i]!, svg.innerHTML]));
    await expect(mark('copy')).toBe(true);
    await userEvent.click(button);
    await expect(args.onCopy).toHaveBeenCalledWith('const total = 12345678901234567890n;');
    // The swap is a transition of scale and opacity, not a jump.
    await waitFor(() => expect(button.getAnimations({ subtree: true }).map((animation) => (animation as CSSTransition).transitionProperty)).toEqual(expect.arrayContaining(['scale', 'opacity'])));
    await waitFor(() => expect(mark('check')).toBe(true));
    const check = button.querySelector('svg[data-shown]')!;
    await waitFor(() => expect(getComputedStyle(check).opacity).toBe('1'));
    // And back after two seconds.
    await waitFor(() => expect(mark('copy')).toBe(true), { timeout: 4000 });
    await waitFor(() => expect(getComputedStyle(check).opacity).toBe('0'));
  },
});
