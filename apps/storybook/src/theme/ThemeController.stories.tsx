import { useState } from 'react';
import { Button, ThemeToggle, ThemeTransitionSlider, useThemeController } from '@abmex/ui';
import type { ThemePreference } from '@abmex/ui';
import preview from '../../.storybook/preview';
import { Specimen } from './Specimen';

// The controller drives a local element, not <html>, so it never fights the toolbar.
// No storage key is passed: nothing is persisted.
function Controlled({ target, initial, transitionMs }: { target: HTMLElement; initial: ThemePreference; transitionMs: number }) {
  const theme = useThemeController({ target, initial });
  const [ms, setMs] = useState(transitionMs);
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

function Harness({ initial, transitionMs }: { initial: ThemePreference; transitionMs: number }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  return (
    <div style={{ padding: 'calc(var(--spacing) * 6)', display: 'grid', gap: 'calc(var(--spacing) * 4)' }}>
      <div ref={setTarget} data-mode="dark" style={{ display: 'grid', gap: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 4)', background: 'var(--bg)' }}>
        {/* Changing a control restarts the controller with the new inputs. */}
        {target && <Controlled key={`${initial}-${transitionMs}`} target={target} initial={initial} transitionMs={transitionMs} />}
        <Specimen title="Scope driven by createThemeController" />
      </div>
    </div>
  );
}

const meta = preview.meta({ title: 'ABMEX/Theme/Theme controller', parameters: { layout: 'fullscreen' } });

export const ToggleAndSlider = meta.story({
  args: { initial: 'dark' as ThemePreference, transitionMs: 550 },
  argTypes: {
    initial: { control: 'inline-radio', options: ['dark', 'light', 'system'], description: 'The controller\'s `initial` preference' },
    transitionMs: { control: { type: 'range', min: 0, max: 2000, step: 50 }, description: 'Starting value of the transition slider, in ms' },
  },
  render: ({ initial, transitionMs }) => <Harness initial={initial} transitionMs={transitionMs} />,
});
