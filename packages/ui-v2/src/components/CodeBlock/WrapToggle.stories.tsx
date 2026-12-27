import preview from '@abmex/storybook/preview';
import { expect, userEvent, within } from 'storybook/test';
import { CodeBlockWrapToggle } from '../../contract/__tests__/parts/CodeBlock';
import { CodeBlock } from './CodeBlock';

// CodeBlock.WrapToggle renders only inside CodeBlock; the controls drive it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/CodeBlock/WrapToggle',
  component: CodeBlockWrapToggle,
  args: { label: 'Wrap long lines' },
  argTypes: { className: { control: 'text' }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <CodeBlock language="ts" copyVisibility="always" value={`const address = "https://example.com/${'a-long-path/'.repeat(30)}";`}>
      <CodeBlock.WrapToggle {...args} />
    </CodeBlock>
  ),
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Wrap long lines' });
    const pre = canvasElement.querySelector('pre')!;
    const wrapped = pre.getBoundingClientRect().height;
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle.textContent).toBe('');
    await expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth);
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(pre.getBoundingClientRect().height).toBeLessThan(wrapped);
    await expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
    pre.scrollLeft = 200;
    await expect(pre.scrollLeft).toBe(200);
    await userEvent.click(toggle);
    await expect(pre.getBoundingClientRect().height).toBe(wrapped);
  },
});
