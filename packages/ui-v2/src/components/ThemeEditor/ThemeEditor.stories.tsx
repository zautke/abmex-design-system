import preview from '@abmex/storybook/preview';
// `?raw` yields the stylesheet as a string; nothing is injected.
import tokensCss from '@abmex/themes/phosphor/phosphor.tokens.css?raw';
import { useState } from 'react';
import { DEFAULT_LCH, DEFAULT_THEME, ThemeEditor, themeStylesheet, type ColorFamily, type ColorLCH, type Theme } from './index';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ThemeEditor',
  args: { unstyled: false },
  argTypes: { unstyled: { control: 'boolean' } },
});

/**
 * A working host: themes in state, the palette engine's stylesheet applied to the
 * story only (the host owns persistence and application; the editor owns neither).
 */
export const Default = meta.story({
  parameters: {
    docs: {
      source: {
        // The rendered story includes the host's generated stylesheet; show how a host wires the editor instead.
        code: `import tokensCss from '@abmex/themes/phosphor/phosphor.tokens.css?raw';
import { ThemeEditor, themeStylesheet, type Theme } from '@abmex/ui-v2/ThemeEditor';

// The host owns the themes and their persistence; the editor only edits.
<>
  <style>{themeStylesheet(active)}</style>
  <ThemeEditor
    cssText={tokensCss}
    themes={themes}
    activeTheme={active}
    setActiveThemeId={setActiveId}
    colors={active.colors}
    setColors={(colors) => update({ colors })}
    handleFamilyChange={(family, color) => update({ colors: { ...active.colors, [family]: color } })}
    overrides={active.overrides}
    setOverrides={(overrides) => update({ overrides })}
    handleOverrideChange={(name, value) => update({ overrides: { ...active.overrides, [name]: value } })}
    saveNewTheme={(name) => createTheme(name)}
    renameTheme={(id, name) => renameTheme(id, name)}
    deleteTheme={(id) => deleteTheme(id)}
    onClose={() => setEditorOpen(false)}
  />
</>`,
      },
    },
  },
  render: function Render(args) {
    const [themes, setThemes] = useState<Theme[]>([DEFAULT_THEME, { id: 'dusk', name: 'Dusk', colors: { ...DEFAULT_LCH, teal: { l: 0.7, c: 0.15, h: 300 } }, overrides: {} }]);
    const [activeId, setActiveId] = useState('dusk');
    const active = themes.find((theme) => theme.id === activeId) ?? DEFAULT_THEME;
    const update = (patch: Partial<Theme>) => setThemes((all) => all.map((theme) => (theme.id === active.id ? { ...theme, ...patch } : theme)));
    return (
      <div style={{ display: 'flex', height: '40rem' }}>
        <style>{themeStylesheet(active)}</style>
        <ThemeEditor
          unstyled={args.unstyled}
          onClose={() => {}}
          cssText={tokensCss}
          colors={active.colors}
          setColors={(colors) => update({ colors })}
          overrides={active.overrides}
          setOverrides={(overrides) => update({ overrides })}
          handleFamilyChange={(family: ColorFamily, color: ColorLCH) => update({ colors: { ...active.colors, [family]: color } })}
          handleOverrideChange={(name, value) => {
            const { [name]: _removed, ...rest } = active.overrides;
            update({ overrides: value ? { ...rest, [name]: value } : rest });
          }}
          themes={themes}
          activeTheme={active}
          setActiveThemeId={setActiveId}
          saveNewTheme={(name) => {
            const id = `${name.toLowerCase().replace(/\W+/g, '-')}-${themes.length}`;
            setThemes((all) => [...all, { id, name, colors: active.colors, overrides: active.overrides }]);
            setActiveId(id);
          }}
          renameTheme={(id, name) => setThemes((all) => all.map((theme) => (theme.id === id ? { ...theme, name } : theme)))}
          deleteTheme={(id) => {
            setThemes((all) => all.filter((theme) => theme.id !== id));
            setActiveId(DEFAULT_THEME.id);
          }}
        />
      </div>
    );
  },
});
