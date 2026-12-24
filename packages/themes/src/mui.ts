// MUI 7 adapter: ThemeOptions whose palette is ABMEX role variables, so one MUI
// theme follows every family (phosphor, cev, claude, …) and both modes from CSS alone.
// Usage: merge app overrides INTO the options, e.g.
//   const o = muiThemeOptions(); createTheme({ ...o, typography: { ...o.typography, fontSize: 14 } })
// With cssVariables, createTheme's extra arguments are merged after the CSS
// variables are generated, so overrides passed that way never reach them.
// Pair with <InitColorSchemeScript attribute='[data-mode="%s"]' defaultMode="dark" />
// and import a family's tokens (e.g. "@abmex/themes/phosphor/phosphor.tailwind.css").
// Requires @mui/material >= 7.3 (nativeColor lets MUI derive tones from var()).

const v = (role: string) => `var(--${role})`;
const intent = (role: string) => ({ main: v(role), dark: v(`${role}-hover`), contrastText: v(`${role}-fg`) });

const palette = {
  primary: intent('primary'),
  secondary: intent('emphasis'),
  error: intent('danger'),
  warning: intent('warning'),
  success: intent('success'),
  info: intent('info'),
  background: { default: v('bg'), paper: v('surface') },
  text: { primary: v('fg'), secondary: v('fg-muted'), disabled: v('fg-disabled') },
  divider: v('border'),
};

export function muiThemeOptions() {
  return {
    cssVariables: { colorSchemeSelector: '[data-mode="%s"]', nativeColor: true },
    defaultColorScheme: 'dark' as const,
    colorSchemes: { dark: { palette }, light: { palette } },
    typography: { fontFamily: v('font-sans') },
  };
}
