import preview from '../../.storybook/preview';
import { useThemeKey } from '../tokens/TokenTable';
import { Specimen } from './Specimen';

function Compare() {
  // Both panels follow the toolbar mode; the family differs.
  const mode = useThemeKey().split('|')[0] || 'dark';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 6)' }}>
      <div data-mode={mode}><Specimen title="Phosphor (no data-theme)" /></div>
      <div data-theme="cev" data-mode={mode}><Specimen title="CEV (data-theme=&quot;cev&quot;)" /></div>
    </div>
  );
}

const meta = preview.meta({ title: 'ABMEX/Theme/Families', parameters: { layout: 'fullscreen' } });

// Phosphor has no selector of its own, so this story pins the toolbar family to Phosphor.
export const SideBySide = meta.story({ globals: { family: 'phosphor' }, render: () => <Compare /> });
