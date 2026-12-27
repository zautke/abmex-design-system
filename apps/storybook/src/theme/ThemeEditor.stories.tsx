import { useState } from 'react';
import { ColorSystem, DEFAULT_LCH, DEFAULT_THEME, ThemeEditorPanel, formatOklch, themeStylesheet } from '@abmex/ui';
import type { Theme } from '@abmex/ui';
import tokensCss from '@abmex/themes/phosphor/phosphor.tokens.css?raw';
import kitCss from '../../../../packages/ui/src/styles/tailwind.css?raw';
import preview from '../../.storybook/preview';
import { useThemeKey } from '../tokens/TokenTable';
import type { PaneMode } from './Pane';
import { Specimen } from './Specimen';

// The editor's stylesheet is scoped to the preview pane, so edits re-colour the
// pane and never the page. Nothing is persisted.
const scoped = (css: string) => css.replaceAll(':root, ', '').replaceAll('[data-mode=', '#sb-theme-preview [data-mode=');

function Editor({ previewMode }: { previewMode: PaneMode }) {
  const toolbar = useThemeKey().split('|')[0] || 'dark';
  const mode = previewMode === 'toolbar' ? toolbar : previewMode;
  const [theme, setTheme] = useState<Theme>({ ...DEFAULT_THEME, id: 'story', name: 'Story theme', isDefault: false });
  const patch = (next: Partial<Theme>) => setTheme(t => ({ ...t, ...next }));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(22rem, 28rem) 1fr', blockSize: '44rem', color: 'var(--fg)' }}>
      <ThemeEditorPanel
        onClose={() => {}}
        cssText={`${tokensCss}\n${kitCss}`}
        colors={theme.colors}
        setColors={colors => patch({ colors })}
        overrides={theme.overrides}
        setOverrides={overrides => patch({ overrides })}
        handleFamilyChange={(family, color) => patch({ colors: { ...theme.colors, [family]: color } })}
        handleOverrideChange={(name, value) => {
          const overrides = { ...theme.overrides };
          if (value) overrides[name] = value; else delete overrides[name];
          patch({ overrides });
        }}
        onResetAll={() => patch({ colors: DEFAULT_LCH, overrides: {} })}
        themes={[theme]}
        activeTheme={theme}
        setActiveThemeId={() => {}}
        saveNewTheme={() => {}}
        deleteTheme={() => {}}
        renameTheme={(_, name) => patch({ name })}
      />
      <div id="sb-theme-preview" style={{ overflow: 'auto' }}>
        <style>{scoped(themeStylesheet(theme))}</style>
        <div data-mode={mode} style={{ padding: 'calc(var(--spacing) * 6)', display: 'grid', alignContent: 'start', gap: 'calc(var(--spacing) * 4)', background: 'var(--bg)', minBlockSize: '100%' }}>
          <Specimen title="Preview of the edited theme" />
        </div>
      </div>
    </div>
  );
}

function ColorPicker({ initial }: { initial: string }) {
  const [color, setColor] = useState(initial);
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)', padding: 'calc(var(--spacing) * 6)', inlineSize: '24rem', color: 'var(--fg)' }}>
      <ColorSystem color={color} onChange={setColor} />
      <output style={{ display: 'flex', gap: 'calc(var(--spacing) * 2)', alignItems: 'center', fontFamily: 'var(--font-mono)' }}>
        <span style={{ inlineSize: '1.5rem', blockSize: '1.5rem', background: color, border: 'var(--border-width) solid var(--border)' }} />{color}
      </output>
    </div>
  );
}

const meta = preview.meta({ title: 'ABMEX/Theme/Theme editor', parameters: { layout: 'fullscreen' } });

export const EditorWithPreview = meta.story({
  args: { previewMode: 'toolbar' as PaneMode },
  argTypes: { previewMode: { control: 'inline-radio', options: ['toolbar', 'dark', 'light'], description: 'Mode of the preview pane; "toolbar" follows the toolbar' } },
  render: ({ previewMode }) => <Editor previewMode={previewMode} />,
});

export const ColorSystemPicker = meta.story({
  args: { initialColor: formatOklch(DEFAULT_LCH.emerald) },
  argTypes: { initialColor: { control: 'text', description: 'Starting colour (any CSS colour); changing it restarts the picker' } },
  render: ({ initialColor }) => <ColorPicker key={initialColor} initial={initialColor} />,
});
