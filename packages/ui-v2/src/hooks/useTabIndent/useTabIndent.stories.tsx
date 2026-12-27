import preview from '@abmex/storybook/preview';
import { useRef, useState } from 'react';
import { TextField } from '../../components/TextField/TextField';
import { useTabIndent, type TabIndentSpaces } from './index';

/** Calls useTabIndent on an ABMEX TextField's TextArea. */
function TabIndentDemo({ spaces }: { spaces: TabIndentSpaces }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState('function example() {\nreturn 1;\n}');
  const onKeyDown = useTabIndent(ref, value, setValue, spaces);
  return (
    <TextField value={value} onChange={setValue} className="max-w-96">
      <TextField.Label>Code</TextField.Label>
      <TextField.TextArea ref={ref} rows={5} onKeyDown={onKeyDown} className="font-mono" />
      <TextField.Description>Tab inserts {spaces} spaces. Shift+Tab moves focus out as usual.</TextField.Description>
    </TextField>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useTabIndent',
  args: { spaces: 2 as TabIndentSpaces },
  argTypes: { spaces: { control: 'inline-radio', options: [2, 4] } },
  parameters: {
    docs: {
      description: {
        component: `**useTabIndent** makes Tab in a controlled textarea insert 2 or 4 spaces at the cursor (replacing a selection) instead of moving focus. Shift+Tab keeps its native behaviour, so keyboard users can always leave the field, and keys pressed during IME composition are left alone. Pass the textarea's ref, its value and setter; put the returned handler on \`onKeyDown\`.

An ABMEX hook, ported from \`@abmex/ui\` v1 with the same signature. React Aria has no equivalent (principle 6).

\`\`\`tsx
const onKeyDown = useTabIndent(ref, value, setValue, 2);
<TextField value={value} onChange={setValue}><TextField.TextArea ref={ref} onKeyDown={onKeyDown} /></TextField>
\`\`\``,
      },
    },
  },
  render: ({ spaces }) => <TabIndentDemo spaces={spaces} />,
});

export const Default = meta.story({});
