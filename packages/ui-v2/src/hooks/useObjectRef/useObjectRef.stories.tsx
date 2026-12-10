import preview from '@abmex/storybook/preview';
import { useRef, useState, type Ref } from 'react';
import { Button } from '../../components/Button';
import { Text } from '../../components/Text';
import { useObjectRef } from '.';

/** A field that accepts any ref (callback or object) and reads its own element through useObjectRef. */
function Field({ ref, placeholder, onSelect }: { ref?: Ref<HTMLInputElement>; placeholder: string; onSelect: (el: HTMLInputElement | null) => void }) {
  const objectRef = useObjectRef(ref);
  return (
    <div className="flex items-center gap-2">
      <input ref={objectRef} aria-label={placeholder} placeholder={placeholder} className="rounded-field border border-border bg-surface px-3 py-1 text-fg" />
      <Button variant="outline" size="sm" onPress={() => { objectRef.current?.select(); onSelect(objectRef.current); }}>Select text</Button>
    </div>
  );
}

interface UseObjectRefDemoProps {
  /** Placeholder of the input. @default 'Type, then select' */
  placeholder?: string;
}

/** The parent passes a callback ref; the child still has a ref object for its own use. Both see the same element. */
function UseObjectRefDemo({ placeholder = 'Type, then select' }: UseObjectRefDemoProps) {
  const parentElement = useRef<HTMLInputElement | null>(null);
  const [seen, setSeen] = useState('press Select text');
  const report = (own: HTMLInputElement | null) =>
    setSeen(`child's objectRef: <${own?.tagName.toLowerCase()}>, parent's callback ref: <${parentElement.current?.tagName.toLowerCase()}>, same element: ${String(own === parentElement.current)}`);
  return (
    <div className="flex flex-col items-start gap-2">
      <Field placeholder={placeholder} onSelect={report} ref={(el) => { parentElement.current = el; }} />
      <Text as="output" tone="muted" className="font-mono text-sm">{seen}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useObjectRef',
  component: UseObjectRefDemo,
  args: { placeholder: 'Type, then select' },
  parameters: {
    docs: {
      description: {
        component:
          '`useObjectRef` turns a forwarded ref of any kind into a ref object a component can read, while still updating the forwarded ref. [React Aria: useObjectRef](https://react-aria.adobe.com/useObjectRef)',
      },
    },
  },
});

export const Default = meta.story({});
