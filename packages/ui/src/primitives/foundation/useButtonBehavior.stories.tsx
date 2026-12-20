import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { useButtonBehavior } from './useButtonBehavior';
import type { ButtonBehaviorInput } from './useButtonBehavior';

// A div given button semantics: the hook supplies click, Enter and Space handling.
function Harness({ disabled, semantics }: { disabled: boolean; semantics: ButtonBehaviorInput['semantics'] }) {
  const [log, setLog] = useState<string[]>([]);
  const behavior = useButtonBehavior({ disabled, semantics, onAction: e => setLog(l => [`action via ${e.type}`, ...l].slice(0, 5)) });
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)', color: 'var(--fg)' }}>
      <div
        {...behavior}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        style={{ padding: 'calc(var(--spacing) * 2) calc(var(--spacing) * 4)', border: '1px solid var(--border)', background: 'var(--surface-2)', justifySelf: 'start', opacity: disabled ? 'var(--opacity-disabled)' : 1 }}
      >
        Custom element with button behaviour
      </div>
      <output style={{ fontFamily: 'var(--font-mono)' }}>{log.length ? log.join(' · ') : 'Press, click, or focus and press Enter or Space'}</output>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Hooks/useButtonBehavior',
  args: { disabled: false, semantics: 'custom' as ButtonBehaviorInput['semantics'] },
  argTypes: { semantics: { control: 'inline-radio', options: ['custom', 'button', 'link'] } },
  render: args => <Harness disabled={args.disabled} semantics={args.semantics} />,
});

export const Default = meta.story({});

export const Disabled = meta.story({ args: { disabled: true } });
