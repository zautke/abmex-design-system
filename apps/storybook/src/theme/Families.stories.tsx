import preview from '../../.storybook/preview';
import { Pane, paneArgTypes } from './Pane';
import type { PaneFamily, PaneMode } from './Pane';
import { Specimen } from './Specimen';

interface Args { leftMode: PaneMode; leftFamily: PaneFamily; rightMode: PaneMode; rightFamily: PaneFamily }

const meta = preview.meta({ title: 'ABMEX/Theme/Families', parameters: { layout: 'fullscreen' } });

const label = (family: PaneFamily) => family === 'cev' ? 'CEV (data-theme="cev")' : 'Phosphor (no data-theme)';

// Phosphor has no selector of its own, so this story pins the toolbar family to Phosphor.
export const SideBySide = meta.story({
  globals: { family: 'phosphor' },
  args: { leftMode: 'toolbar', leftFamily: 'phosphor', rightMode: 'toolbar', rightFamily: 'cev' } satisfies Args,
  argTypes: { ...paneArgTypes('left'), ...paneArgTypes('right') },
  render: ({ leftMode, leftFamily, rightMode, rightFamily }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 6)' }}>
      <Pane mode={leftMode} family={leftFamily}><Specimen title={label(leftFamily)} /></Pane>
      <Pane mode={rightMode} family={rightFamily}><Specimen title={label(rightFamily)} /></Pane>
    </div>
  ),
});
