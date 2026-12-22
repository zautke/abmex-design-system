import preview from '@abmex/storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { MermaidDiagram } from './MermaidDiagram';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/MermaidDiagram',
  component: MermaidDiagram,
  args: {
    value: 'flowchart LR\n  A[Export file] --> B{New conversation?}\n  B -->|yes| C[Insert messages]\n  B -->|no| D[Skip duplicate]',
    label: 'Import flow',
    securityLevel: 'strict',
    unstyled: false,
    onRenderError: fn(),
  },
  argTypes: {
    value: { control: 'text' },
    caption: { control: 'text' },
    mode: { control: 'inline-radio', options: ['light', 'dark'] },
    securityLevel: { control: 'inline-radio', options: ['strict', 'loose'] },
    renderSource: { control: false },
    slotProps: { control: false },
  },
});

/** Drawn in the colours of the current mode; the source shows until the drawing is ready. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const drawing = await canvas.findByLabelText('Import flow', {}, { timeout: 10000 });
    await expect(drawing.tagName.toLowerCase()).toBe('svg');
  },
});

export const Caption = meta.story({ args: { caption: 'How an import skips duplicates' } });

/** A source that does not parse stays readable as code. */
export const InvalidSource = meta.story({
  args: { value: 'flowchart LR\n  A[Unclosed --> B' },
  play: async ({ canvas, args }) => {
    await waitFor(() => expect(args.onRenderError).toHaveBeenCalled(), { timeout: 10000 });
    await expect(canvas.getByText(/Unclosed/)).toBeVisible();
  },
});

/** `renderSource` replaces the plain code shown while loading and for a source that does not parse. */
export const CustomFallback = meta.story({
  args: { ...InvalidSource.input.args, renderSource: (value) => <CodeBlock language="mermaid" value={value} /> },
  play: async ({ canvas, args }) => {
    await waitFor(() => expect(args.onRenderError).toHaveBeenCalled(), { timeout: 10000 });
    await expect(canvas.getByRole('button', { name: 'Copy mermaid code' })).toBeInTheDocument();
  },
});
