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
    CALLBACKS.map((name) => [
      name,
      () => {
        (props[name] as (() => void) | undefined)?.();
        setLog((entries) => [`${name}`, ...entries].slice(0, 12));
      },
    ]),
  ) as Pick<InputBarKeyboardHandlerProps, (typeof CALLBACKS)[number]>;

  return (
    <div className="flex w-md flex-col gap-3 text-fg">
      <InputBarKeyboardHandler {...props} {...wired}>
        {({ onKeyDown }) => (
          <textarea
            aria-label="Keyboard test input"
            placeholder="Type here, then press Enter, Shift+Enter, arrows, Tab or Escape"
            rows={3}
            onKeyDown={onKeyDown}
            className="resize-none rounded-lg border border-border bg-surface p-2 text-fg"
          />
        )}
      </InputBarKeyboardHandler>
      <section aria-label="Reported callbacks">
        <div className="text-xs text-fg-muted">Reported callbacks, newest first</div>
        <ol aria-live="polite" className="m-0 min-h-32 rounded-lg border border-border bg-bg py-2 pr-2 pl-6 font-mono text-xs">
          {log.length === 0 ? <li className="list-none text-fg-muted">Nothing yet</li> : null}
          {log.map((entry, i) => (
            <li key={`${entry}-${log.length - i}`}>{entry}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/AI/Composer/InputBarKeyboardHandler',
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
