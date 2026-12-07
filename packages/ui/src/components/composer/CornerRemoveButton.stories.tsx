import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Undo2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { CornerRemoveButton } from './AttachmentStrip';

// The badge sits on the corner of a `group` tile and only shows while the tile is
// hovered or the button has keyboard focus. Hover the tile (or Tab to it) to see it.
function Tile({ children }: { children: ReactNode }) {
  return (
    <div style={{ padding: 'calc(var(--spacing) * 4)' }}>
      <div
        className="group"
        style={{
          position: 'relative',
          width: '3.5rem',
          height: '3.5rem',
          borderRadius: '0.5rem',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
        }}
      >
        {children}
      </div>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/CornerRemoveButton',
  component: CornerRemoveButton,
  args: { label: 'Remove image.png', onClick: fn() },
  argTypes: { pressed: { control: 'boolean' } },
  render: args => (
    <Tile>
      <CornerRemoveButton {...args} />
    </Tile>
  ),
});

export const Default = meta.story({});

export const Pressed = meta.story({ args: { label: 'Keep image.png', pressed: true } });

export const CustomGlyph = meta.story({
  args: { label: 'Restore image.png', children: <Undo2 size={11} strokeWidth={2.5} /> },
});
