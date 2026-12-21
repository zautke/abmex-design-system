import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { useState } from 'react';
import { InputBarKeyboardHandler, type InputBarKeyboardHandlerProps } from './InputBarKeyboardHandler';

type HarnessProps = Omit<InputBarKeyboardHandlerProps, 'children'>;

const CALLBACKS = [
  'onSubmit',
  'onHistoryUp',
  'onHistoryDown',
  'onCancelHistoryNavigation',
  'onTab',
  'onArrowLeft',
  'onArrowRight',
  'onCtrlEnter',
  'onShiftEnter',
  'onAltEnter',
  'onEscape',
] as const;

// The handler renders no DOM of its own: it hands an onKeyDown to its child.
// This harness wires it to a textarea and logs every callback it fires.
function Harness(props: HarnessProps) {
  const [log, setLog] = useState<string[]>([]);
  const wired = Object.fromEntries(
    CALLBACKS.map(name => [
      name,
      () => {
        (props[name] as (() => void) | undefined)?.();
        setLog(entries => [`${name}`, ...entries].slice(0, 12));
      },
    ]),
  ) as Pick<InputBarKeyboardHandlerProps, (typeof CALLBACKS)[number]>;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'calc(var(--spacing) * 3)',
        width: '28rem',
        color: 'var(--fg)',
      }}
    >
      <InputBarKeyboardHandler {...props} {...wired}>
        {({ onKeyDown }) => (
          <textarea
            aria-label="Keyboard test input"
            placeholder="Type here, then press Enter, Shift+Enter, arrows, Tab or Escape"
            rows={3}
            onKeyDown={onKeyDown}
            style={{
              resize: 'none',
              padding: 'calc(var(--spacing) * 2)',
              background: 'var(--surface)',
              color: 'var(--fg)',
              border: '1px solid var(--border)',
              borderRadius: '0.5rem',
            }}
          />
        )}
      </InputBarKeyboardHandler>
      <section aria-label="Reported callbacks">
        <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Reported callbacks, newest first</div>
        <ol
          aria-live="polite"
          style={{
            margin: 0,
            minHeight: '8rem',
            padding: 'calc(var(--spacing) * 2) calc(var(--spacing) * 6)',
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: '0.75rem',
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: '0.5rem',
          }}
        >
          {log.length === 0 ? <li style={{ listStyle: 'none', opacity: 0.6 }}>Nothing yet</li> : null}
          {log.map((entry, i) => (
            <li key={`${entry}-${log.length - i}`}>{entry}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Composer/InputBarKeyboardHandler',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Composer/InputBarKeyboardHandler in @abmex/ai' } },
  component: InputBarKeyboardHandler,
  args: {
    streaming: false,
    disabled: false,
    shiftEnterToSend: false,
    onSubmit: fn(),
    onHistoryUp: fn(),
    onHistoryDown: fn(),
    onCancelHistoryNavigation: fn(),
    onTab: fn(),
    onArrowLeft: fn(),
    onArrowRight: fn(),
    onCtrlEnter: fn(),
    onShiftEnter: fn(),
    onAltEnter: fn(),
    onEscape: fn(),
    // Required by the type; the harness supplies its own textarea child.
    children: () => null,
  },
  argTypes: {
    streaming: { control: 'boolean' },
    disabled: { control: 'boolean' },
    shiftEnterToSend: { control: 'boolean' },
    children: { control: false },
  },
  render: ({ children: _children, ...args }) => <Harness {...args} />,
});

export const Default = meta.story({});

/** Shift+Enter submits; bare Enter inserts a newline. */
export const ShiftEnterToSend = meta.story({ args: { shiftEnterToSend: true } });

/** While streaming, Enter, arrows and Escape no longer submit or navigate history. */
export const Streaming = meta.story({ args: { streaming: true } });

export const Disabled = meta.story({ args: { disabled: true } });
