import preview from '@abmex/storybook/preview';
import { expect, userEvent, within } from 'storybook/test';
import { CodeBlockExpandToggle } from '../../contract/__tests__/parts/CodeBlock';
import { CodeBlock } from './CodeBlock';

// CodeBlock.ExpandToggle renders only inside CodeBlock; the controls drive it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/CodeBlock/ExpandToggle',
  component: CodeBlockExpandToggle,
  args: { label: 'Show all lines' },
  argTypes: { className: { control: 'text' }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <CodeBlock language="ts" copyVisibility="always" maxHeight="10rem" value={Array.from({ length: 24 }, (_, i) => `const line${i + 1} = ${i + 1};`).join('\n')}>
      <CodeBlock.ExpandToggle {...args} />
    </CodeBlock>
  ),
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Show all lines' });
    const body = canvasElement.querySelector<HTMLElement>('[data-slot="code-block-body"]')!;
    const height = () => body.getBoundingClientRect().height;
    const glide = async () => {
      const heights: number[] = [];
      while (body.getAnimations().some((animation) => animation.playState === 'running')) { heights.push(height()); await new Promise(requestAnimationFrame); }
      return heights;
    };
    await expect(height()).toBe(160);
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const opening = await glide();
    const full = height();
    await expect(full).toBeGreaterThan(400);
    await expect(opening.some((h) => h > 162 && h < full - 2)).toBe(true);
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const closing = await glide();
    await expect(closing.some((h) => h > 162 && h < full - 2)).toBe(true);
    await expect(height()).toBe(160);
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  },
});
