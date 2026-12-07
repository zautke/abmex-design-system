import { useState } from 'react';
import { Button, ThemeToggle, ThemeTransitionSlider, useThemeController } from '@abmex/ui';
import type { ThemePreference } from '@abmex/ui';
import preview from '../../.storybook/preview';
import { Specimen } from './Specimen';

// The controller drives a local element, not <html>, so it never fights the toolbar.
// No storage key is passed: nothing is persisted.
function Controlled({ target }: { target: HTMLElement }) {
  const theme = useThemeController({ target, initial: 'dark' });
  const [ms, setMs] = useState(550);
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)', color: 'var(--fg)' }}>
      <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 3)', alignItems: 'center', flexWrap: 'wrap' }}>
        <ThemeToggle theme={theme.resolved} onToggle={theme.toggle} isTransitioning={theme.isTransitioning} />
        {(['dark', 'light', 'system'] as ThemePreference[]).map(p => (
          <Button key={p} aria-pressed={theme.preference === p} options={{ size: 'sm', variant: theme.preference === p ? 'solid' : 'outline' }} onAction={() => theme.setPreference(p)}>{p}</Button>
        ))}
        <div style={{ inlineSize: '16rem' }}><ThemeTransitionSlider value={ms} onValueChange={v => { setMs(v); target.style.setProperty('--theme-transition-duration', `${v}ms`); }} /></div>
      </div>
      <output style={{ fontFamily: 'var(--font-mono)' }}>
        preference {theme.preference} · resolved {theme.resolved} · transitioning {String(theme.isTransitioning)}
      </output>
    </div>
  );
}

function Harness() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  return (
    <div style={{ padding: 'calc(var(--spacing) * 6)', display: 'grid', gap: 'calc(var(--spacing) * 4)' }}>
      <div ref={setTarget} data-mode="dark" style={{ display: 'grid', gap: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 4)', background: 'var(--bg)' }}>
        {target && <Controlled target={target} />}
        <Specimen title="Scope driven by createThemeController" />
      </div>
    </div>
  );
}

const meta = preview.meta({ title: 'ABMEX/Theme/Theme controller', parameters: { layout: 'fullscreen' } });

export const ToggleAndSlider = meta.story({ render: () => <Harness /> });
