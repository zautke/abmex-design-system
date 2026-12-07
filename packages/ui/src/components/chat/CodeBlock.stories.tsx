import preview from '@abmex/storybook/preview';
import { CodeBlock } from './CodeBlock';

const tsx = `import { useState } from 'react';

export function Counter({ start = 0 }: { start?: number }) {
  const [count, setCount] = useState(start);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}`;

const meta = preview.meta({
  title: 'ABMEX/Components/CodeBlock',
  component: CodeBlock,
  args: { language: 'tsx', value: tsx },
  argTypes: { language: { control: 'select', options: ['tsx', 'ts', 'json', 'bash', 'css', 'python', ''] } },
  decorators: [Story => <div style={{ maxWidth: '40rem' }}><Story /></div>],
});

export const Default = meta.story({});

export const Json = meta.story({
  args: { language: 'json', value: JSON.stringify({ name: 'example-project', version: '1.0.0', private: true, scripts: { build: 'vite build' } }, null, 2) },
});

export const Shell = meta.story({ args: { language: 'bash', value: 'pnpm install\npnpm build\nls dist/' } });

export const NoLanguage = meta.story({ args: { language: '', value: 'Plain text with no language set.\nThe header reads "text".' } });

export const LongLines = meta.story({
  args: {
    language: 'ts',
    value: `const message = '${'This line is long enough to wrap inside the block instead of scrolling. '.repeat(4)}';`,
  },
});
