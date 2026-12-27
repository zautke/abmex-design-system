import preview from '@abmex/storybook/preview';
import { createContext, type ReactNode, type Ref } from 'react';
import { Text } from '../../components/Text/Text';
import { useContextProps, type ContextValue } from './index';

type Tone = 'neutral' | 'primary' | 'danger';

interface BadgeProps { tone?: Tone; children?: ReactNode; ref?: Ref<HTMLSpanElement> }

const BadgeContext = createContext<ContextValue<BadgeProps, HTMLSpanElement>>(null);

const tones: Record<Tone, string> = { neutral: 'bg-surface-2 text-fg', primary: 'bg-primary-soft text-primary-soft-fg', danger: 'bg-danger-soft text-danger-soft-fg' };

/** A component that takes its props from BadgeContext too: useContextProps merges them, local props winning. */
function Badge(input: BadgeProps) {
  const [props, ref] = useContextProps(input, input.ref ?? null, BadgeContext);
  const tone = props.tone ?? 'neutral';
  return <span ref={ref} className={`rounded-base px-2 py-1 ${tones[tone]}`}>{props.children} ({tone})</span>;
}

function ContextPropsDemo({ contextTone, localTone }: { contextTone: Tone; localTone: Tone }) {
  return (
    <div className="grid gap-2">
      <BadgeContext.Provider value={{ tone: contextTone }}>
        <div className="flex gap-2">
          <Badge>From context</Badge>
          <Badge tone={localTone}>Local prop</Badge>
        </div>
      </BadgeContext.Provider>
      <Text tone="muted" size="sm">The provider sets tone {contextTone}; the second badge's own tone {localTone} wins.</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useContextProps',
  args: { contextTone: 'primary' as Tone, localTone: 'danger' as Tone },
  argTypes: {
    contextTone: { control: 'inline-radio', options: ['neutral', 'primary', 'danger'] },
    localTone: { control: 'inline-radio', options: ['neutral', 'primary', 'danger'] },
  },
  parameters: {
    docs: {
      description: {
        component: `**useContextProps** lets a component of your own take props from a parent through a context, the way every React Aria component does: it merges the context's props under the component's own (local props win, event handlers chain, \`className\` and \`style\` merge), merges the refs, and handles \`slot\`. Create the context with \`createContext<ContextValue<Props, Element>>(null)\`.

From React Aria Components (\`react-aria-components/slots\`), re-exported unchanged by \`@abmex/ui-v2\` with its \`ContextValue\` and \`SlotProps\` types. React Aria docs: [Customization, useContextProps](https://react-aria.adobe.com/customization#usecontextprops).

\`\`\`tsx
const BadgeContext = createContext<ContextValue<BadgeProps, HTMLSpanElement>>(null);
function Badge(input: BadgeProps) {
  const [props, ref] = useContextProps(input, input.ref ?? null, BadgeContext);
  return <span ref={ref}>{props.children}</span>;
}
\`\`\``,
      },
    },
  },
  render: ({ contextTone, localTone }) => <ContextPropsDemo contextTone={contextTone} localTone={localTone} />,
});

export const Default = meta.story({});
