import preview from '../../.storybook/preview';
import { Specimen } from './Specimen';

const meta = preview.meta({ title: 'ABMEX/Theme/Modes', parameters: { layout: 'fullscreen' } });

// Two nested data-mode scopes: each re-resolves every role token, whatever the toolbar says.
export const SideBySide = meta.story({
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 6)' }}>
      <div data-mode="dark"><Specimen title="data-mode=&quot;dark&quot;" /></div>
      <div data-mode="light"><Specimen title="data-mode=&quot;light&quot;" /></div>
    </div>
  ),
});

export const NestedFlip = meta.story({
  render: () => (
    <div style={{ padding: 'calc(var(--spacing) * 6)' }}>
      <div data-mode="dark" style={{ padding: 'calc(var(--spacing) * 4)', background: 'var(--bg)' }}>
        <Specimen title="Dark scope" />
        <div data-mode="light" style={{ marginBlockStart: 'calc(var(--spacing) * 4)' }}>
          <Specimen title="Light scope nested inside the dark one" />
        </div>
      </div>
    </div>
  ),
});
