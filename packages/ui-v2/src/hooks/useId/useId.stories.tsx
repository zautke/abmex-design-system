import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text';
import { useId } from '.';

interface UseIdDemoProps {
  /** An id to use instead of a generated one. */
  id?: string;
}

/** Calls useId and uses the id to connect a label to an input. */
function UseIdDemo({ id }: UseIdDemoProps) {
  const inputId = useId(id || undefined);
  return (
    <div className="flex w-64 flex-col gap-1">
      <label htmlFor={inputId} className="text-sm text-fg">Labelled through useId</label>
      <input id={inputId} className="rounded-field border border-border bg-surface px-3 py-1 text-fg" />
      <Text as="output" tone="muted" className="font-mono text-sm">id: {inputId}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useId',
  component: UseIdDemo,
  args: { id: '' },
  parameters: {
    docs: {
      description: {
        component:
          '`useId` returns a unique id that is stable between the server render and hydration, or the id you pass in. [React Aria: useId](https://react-aria.adobe.com/useId)',
      },
    },
  },
});

export const Default = meta.story({});
