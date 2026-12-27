import preview from '@abmex/storybook/preview';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CodeBlockLineNumbersToggle } from '../../contract/__tests__/parts/CodeBlock';
import { CodeBlock } from './CodeBlock';

// CodeBlock.LineNumbersToggle renders only inside CodeBlock; the controls drive it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/CodeBlock/LineNumbersToggle',
  component: CodeBlockLineNumbersToggle,
  args: { label: 'Line numbers' },
  argTypes: { className: { control: 'text' }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <CodeBlock language="ts" copyVisibility="always" value={Array.from({ length: 24 }, (_, i) => `const line${i + 1} = ${i + 1};`).join('\n')}>
      <CodeBlock.LineNumbersToggle {...args} />
    </CodeBlock>
  ),
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Line numbers' });
    const body = canvasElement.querySelector<HTMLElement>('[data-slot="code-block-body"]')!;
    const numbers = () => [...body.querySelectorAll<HTMLElement>('.react-syntax-highlighter-line-number')];
    const widths: number[] = [];
    const sample = async () => {
      widths.length = 0;
      while (body.getAnimations().length) { widths.push(numbers()[0]?.getBoundingClientRect().width ?? 0); await new Promise(requestAnimationFrame); }
    };
    await expect(numbers()).toHaveLength(0);

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(getComputedStyle(body).transitionTimingFunction).toContain('0.32, 0, 0.67, 0');
    await sample();
    const open = numbers()[0]!.getBoundingClientRect().width;
    // It passed through widths in between, and ended open.
    await expect(widths.some((width) => width > 0.5 && width < open - 0.5)).toBe(true);
    await expect(open).toBeGreaterThan(20);
    await expect(numbers()).toHaveLength(24);

    await userEvent.click(toggle);
    await expect(getComputedStyle(body).transitionTimingFunction).toContain('0.33, 1, 0.68, 1');
    await sample();
    await expect(widths.some((width) => width > 0.5 && width < open - 0.5)).toBe(true);
    await waitFor(() => expect(numbers()).toHaveLength(0));
  },
});
