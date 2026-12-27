import preview from '@abmex/storybook/preview';
import { useRef, useState } from 'react';
import { Text } from '../../components/Text/Text';
import { useButtonBehavior, type ButtonBehaviorInput } from './index';

const look = 'justify-self-start rounded-base border border-border bg-surface-2 px-4 py-2 text-fg outline-focus focus-visible:outline-2 aria-disabled:opacity-50 disabled:opacity-50';

/** Calls useButtonBehavior on an element of the chosen semantics and logs each activation. */
function ButtonBehaviorDemo({ disabled, semantics }: ButtonBehaviorInput) {
  const ref = useRef<HTMLElement>(null);
  const [log, setLog] = useState<string[]>([]);
  const props = useButtonBehavior({ disabled, semantics, onAction: (event) => setLog((all) => [`${event.pointerType}`, ...all].slice(0, 5)) }, ref);
  const label = `A ${semantics} element with button behaviour`;
  return (
    <div className="grid gap-2">
      {semantics === 'button' && <button ref={ref as React.RefObject<HTMLButtonElement>} {...props} className={look}>{label}</button>}
      {semantics === 'link' && <a ref={ref as React.RefObject<HTMLAnchorElement>} href="#activated" {...props} className={look}>{label}</a>}
      {semantics === 'custom' && <div ref={ref as React.RefObject<HTMLDivElement>} {...props} className={look}>{label}</div>}
      <Text className="font-mono" size="sm" role="status">{log.length ? `activated by: ${log.join(', ')}` : 'Click it, or focus it and press Enter or Space'}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useButtonBehavior',
  args: { disabled: false, semantics: 'custom' as ButtonBehaviorInput['semantics'] },
  argTypes: { semantics: { control: 'inline-radio', options: ['custom', 'button', 'link'] }, onAction: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**useButtonBehavior** gives an element button behaviour: one \`onAction\` per click, touch, Enter or Space, nothing while \`disabled\`. \`semantics\` says what the element is: \`button\` (a native button), \`link\` (a native link) or \`custom\` (any other element, which gets \`role="button"\` and a tab stop). Spread the returned props on the element and pass its ref.

A thin wrapper over React Aria's [useButton](https://react-aria.adobe.com/Button) (and [useLink](https://react-aria.adobe.com/Link) for links), which already do this job (principle 6, one of each). It keeps \`@abmex/ui\` v1's input names so v1 code moves over by changing the import; new code should call \`useButton\` directly. Differences from v1: \`onAction\` receives React Aria's \`PressEvent\`, the returned props include \`role\`, \`tabIndex\` and \`aria-disabled\`, and your own handlers are combined with \`mergeProps\`.

\`\`\`tsx
const ref = useRef(null);
const props = useButtonBehavior({ disabled: false, semantics: 'custom', onAction: () => save() }, ref);
<div ref={ref} {...props}>Save</div>
\`\`\``,
      },
    },
  },
  render: ({ disabled, semantics }) => <ButtonBehaviorDemo disabled={disabled} semantics={semantics} />,
});

export const Default = meta.story({});
