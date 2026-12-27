import preview from '@abmex/storybook/preview';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Text } from '../../components/Text/Text';
import { TextField } from '../../components/TextField/TextField';
import { useReadlineKeys } from './index';

/** Calls useReadlineKeys on an ABMEX TextField's TextArea and shows the last chord pressed. */
function ReadlineKeysDemo({ initial }: { initial: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(initial);
  const [last, setLast] = useState('none');
  const readline = useReadlineKeys(ref, value, setValue);
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.ctrlKey !== event.altKey) setLast(`${event.ctrlKey ? 'Ctrl' : 'Alt'}+${event.key.toUpperCase()}`);
    readline(event);
  };
  return (
    <div className="grid max-w-96 gap-2">
      <TextField value={value} onChange={setValue}>
        <TextField.Label>Text with readline keys</TextField.Label>
        <TextField.TextArea ref={ref} rows={3} onKeyDown={onKeyDown} />
        <TextField.Description>Try Ctrl+A, Ctrl+E, Ctrl+K, Ctrl+U, Ctrl+W, Ctrl+Y, Alt+B and Alt+F.</TextField.Description>
      </TextField>
      <Text className="font-mono" size="sm" role="status">last chord: {last} · length: {value.length}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useReadlineKeys',
  args: { initial: 'The quick brown fox jumps over the lazy dog' },
  parameters: {
    docs: {
      description: {
        component: `**useReadlineKeys** adds readline (Emacs) editing keys to a controlled textarea: Ctrl+A and Ctrl+E (line start, end), Ctrl+B (back a character), Alt+B and Alt+F (back, forward a word), Ctrl+K, Ctrl+U, Ctrl+W and Alt+D (kill to line end, to line start, the word before, the word after), Ctrl+D and Ctrl+H (delete forward, back) and Ctrl+Y (yank the last kill). Consecutive kills collect in one buffer in reading order. Every other key, and IME composition, passes through. Pass the textarea's ref, its value and setter; put the returned handler on \`onKeyDown\`.

An ABMEX hook, ported from \`@abmex/ui\` v1 with the same signature and key map (one fix: a kill before the cursor now goes in front of the buffer, as in readline). React Aria has no equivalent (principle 6).

\`\`\`tsx
const onKeyDown = useReadlineKeys(ref, value, setValue);
<TextField value={value} onChange={setValue}><TextField.TextArea ref={ref} onKeyDown={onKeyDown} /></TextField>
\`\`\``,
      },
    },
  },
  render: ({ initial }) => <ReadlineKeysDemo initial={initial} />,
});

export const Default = meta.story({});
