import preview from '@abmex/storybook/preview';
import { createContext } from 'react';
import type { ContextValue } from '../useContextProps';
import { useSlottedContext } from './index';

interface NoteValue { label: string }

const NoteContext = createContext<ContextValue<NoteValue, HTMLElement>>(null);

/** Reads the value its slot names from NoteContext with useSlottedContext. */
function NoteLine({ slot }: { slot: 'title' | 'footer' }) {
  const value = useSlottedContext(NoteContext, slot);
  return (
    <p className={slot === 'title' ? 'font-medium text-fg-strong' : 'text-fg-muted'}>
      <code className="font-mono">{slot}</code>: {value?.label ?? 'no value'}
    </p>
  );
}

function SlottedContextDemo({ title, footer }: { title: string; footer: string }) {
  return (
    <NoteContext.Provider value={{ slots: { title: { label: title }, footer: { label: footer } } }}>
      <div className="grid max-w-80 gap-1 rounded-base border border-border p-3">
        <NoteLine slot="title" />
        <NoteLine slot="footer" />
      </div>
    </NoteContext.Provider>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSlottedContext',
  args: { title: 'Release notes', footer: 'Updated today' },
  parameters: {
    docs: {
      description: {
        component: `**useSlottedContext** reads a context value that may be split into named slots (\`{ slots: { title: …, footer: … } }\`) and returns the value for the \`slot\` you pass, or the whole value when the context has no slots. It is how React Aria gives two \`Text\` elements in one component different props; use it in your own components when you only need the value, and \`useContextProps\` when you need merged props and refs.

From React Aria Components (\`react-aria-components/slots\`), re-exported unchanged by \`@abmex/ui-v2\`. React Aria docs: [Customization, useSlottedContext](https://react-aria.adobe.com/customization#useslottedcontext).

\`\`\`tsx
const value = useSlottedContext(NoteContext, 'title');
<NoteContext.Provider value={{ slots: { title: { label: 'Release notes' }, footer: { label: 'Updated today' } } }}>…</NoteContext.Provider>
\`\`\``,
      },
    },
  },
  render: ({ title, footer }) => <SlottedContextDemo title={title} footer={footer} />,
});

export const Default = meta.story({});
