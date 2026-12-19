import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
// The real stylesheets seed the semantic-variable list, as a consumer's
// `?raw` import would. `?raw` yields a string; nothing is injected.
import tokensCss from '@abmex/themes/phosphor/phosphor.tokens.css?raw';
import kitCss from '../../styles/tailwind.css?raw';
import { DEFAULT_LCH, DEFAULT_THEME, type ColorFamily, type ColorLCH, type Theme } from '../../types/theme';
import { formatOklch } from '../../utils/themePalette';
import { ThemeEditorPanel, type ThemeEditorPanelProps } from './ThemeEditorPanel';

const CSS_TEXT = `${tokensCss}\n${kitCss}`;

const custom = (id: string, name: string, overrides: Record<string, string> = {}): Theme => ({
  id,
  name,
  colors: DEFAULT_LCH,
  overrides,
  isDefault: false,
});

const THEMES: Theme[] = [DEFAULT_THEME, custom('theme-a', 'Theme A'), custom('theme-b', 'Theme B')];

const MANY_THEMES: Theme[] = [
  DEFAULT_THEME,
  ...Array.from({ length: 10 }, (_, i) => custom(`theme-${i + 1}`, `Theme ${i + 1}`)),
];

const WITH_OVERRIDES: Theme = {
  ...custom('theme-a', 'Theme A', {
    '--primary': formatOklch(DEFAULT_LCH.rose),
    '--danger': formatOklch(DEFAULT_LCH.amber),
  }),
  colors: { ...DEFAULT_LCH, teal: DEFAULT_LCH.emerald },
};

type StoryArgs = ThemeEditorPanelProps;

// In-memory theme store. It edits theme objects only; it never applies them to
// the document, so the editor's changes are visible in its own rows and swatches.
function Store({ initialThemes, initialActiveId, ...args }: StoryArgs & { initialThemes: Theme[]; initialActiveId: string }) {
  const [themes, setThemes] = useState(initialThemes);
  const [activeId, setActiveId] = useState(initialActiveId);
  const active = themes.find(t => t.id === activeId) ?? themes[0] ?? DEFAULT_THEME;

  const patchActive = (patch: Partial<Theme>) =>
    setThemes(list => list.map(t => (t.id === active.id ? { ...t, ...patch } : t)));

  return (
    <div style={{ height: '40rem', display: 'flex', color: 'var(--fg)' }}>
      <ThemeEditorPanel
        {...args}
        themes={themes}
        activeTheme={active}
        colors={active.colors}
        overrides={active.overrides}
        setColors={(colors: Record<ColorFamily, ColorLCH>) => {
          patchActive({ colors });
          args.setColors(colors);
        }}
        setOverrides={(overrides: Record<string, string>) => {
          patchActive({ overrides });
          args.setOverrides(overrides);
        }}
        handleFamilyChange={(family, color) => {
          patchActive({ colors: { ...active.colors, [family]: color } });
          args.handleFamilyChange(family, color);
        }}
        handleOverrideChange={(name, value) => {
          const overrides = { ...active.overrides };
          if (value) overrides[name] = value;
          else delete overrides[name];
          patchActive({ overrides });
          args.handleOverrideChange(name, value);
        }}
        onResetAll={() => {
          patchActive({ colors: DEFAULT_LCH, overrides: {} });
          args.onResetAll?.();
        }}
        setActiveThemeId={id => {
          setActiveId(id);
          args.setActiveThemeId(id);
        }}
        saveNewTheme={name => {
          const id = `theme-${Date.now()}`;
          setThemes(list => [...list, { ...active, id, name, isDefault: false }]);
          setActiveId(id);
          args.saveNewTheme(name);
        }}
        deleteTheme={id => {
          setThemes(list => list.filter(t => t.id !== id));
          if (id === activeId) setActiveId(DEFAULT_THEME.id);
          args.deleteTheme(id);
        }}
        renameTheme={(id, name) => {
          setThemes(list => list.map(t => (t.id === id ? { ...t, name } : t)));
          args.renameTheme(id, name);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/ThemeEditorPanel',
  component: ThemeEditorPanel,
  args: {
    cssText: CSS_TEXT,
    colors: DEFAULT_LCH,
    overrides: {},
    themes: THEMES,
    activeTheme: DEFAULT_THEME,
    themeStatus: '',
    onClose: fn(),
    setColors: fn(),
    setOverrides: fn(),
    handleFamilyChange: fn(),
    handleOverrideChange: fn(),
    onResetAll: fn(),
    setActiveThemeId: fn(),
    saveNewTheme: fn(),
    deleteTheme: fn(),
    renameTheme: fn(),
  },
  argTypes: {
    themeStatus: { control: 'text' },
    cssText: { control: false },
    colors: { control: false },
    overrides: { control: false },
    themes: { control: false },
    activeTheme: { control: false },
  },
  parameters: {
    layout: 'fullscreen',
    // The stories pass the full token stylesheet as cssText; the auto snippet would print it (about 730 lines).
    docs: {
      source: {
        code: `import tokensCss from '@abmex/themes/phosphor/phosphor.tokens.css?raw';
import { ThemeEditorPanel } from '@abmex/ui';

<ThemeEditorPanel
  cssText={tokensCss}
  themes={themes}
  activeTheme={activeTheme}
  setActiveThemeId={setActiveThemeId}
  colors={activeTheme.colors}
  setColors={setColors}
  handleFamilyChange={handleFamilyChange}
  overrides={activeTheme.overrides}
  setOverrides={setOverrides}
  handleOverrideChange={handleOverrideChange}
  onResetAll={resetActiveTheme}
  saveNewTheme={saveNewTheme}
  renameTheme={renameTheme}
  deleteTheme={deleteTheme}
  themeStatus={themeStatus}
  onClose={closeEditor}
/>`,
      },
    },
  },
  render: args => <Store {...args} initialThemes={args.themes} initialActiveId={args.activeTheme.id} />,
});

export const Default = meta.story({});

export const CustomThemeActive = meta.story({ args: { activeTheme: THEMES[1]! } });

/** A theme with one family moved and two role overrides set. */
export const WithOverrides = meta.story({
  args: { themes: [DEFAULT_THEME, WITH_OVERRIDES], activeTheme: WITH_OVERRIDES },
});

export const ManyThemes = meta.story({ args: { themes: MANY_THEMES, activeTheme: MANY_THEMES[3]! } });

export const Saving = meta.story({ args: { themeStatus: 'Saving…' } });

export const NotSaved = meta.story({ args: { themeStatus: 'Not saved. Retrying' } });
