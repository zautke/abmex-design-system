import type { ReactNode } from 'react';
import { useThemeKey } from '../tokens/TokenTable';

export type PaneMode = 'toolbar' | 'dark' | 'light';
export type PaneFamily = 'phosphor' | 'cev' | 'claude';

/** Controls for one pane's theme: its mode (or the toolbar's) and its family. */
export const paneArgTypes = (pane: string) => ({
  [`${pane}Mode`]: { control: 'inline-radio', options: ['toolbar', 'dark', 'light'], description: `Mode of the ${pane} pane; "toolbar" follows the toolbar` },
  [`${pane}Family`]: { control: 'inline-radio', options: ['phosphor', 'cev', 'claude'], description: `Family of the ${pane} pane` },
}) as const;

/**
 * A theme scope. Phosphor has no selector of its own, so a Phosphor pane only
 * shows Phosphor when the page family is Phosphor: stories using panes pin the
 * toolbar family to Phosphor.
 */
export function Pane({ mode, family, children, style }: { mode: PaneMode; family: PaneFamily; children: ReactNode; style?: React.CSSProperties }) {
  const toolbar = useThemeKey().split('|')[0] || 'dark';
  return <div data-theme={family === 'phosphor' ? undefined : family} data-mode={mode === 'toolbar' ? toolbar : mode} style={style}>{children}</div>;
}
