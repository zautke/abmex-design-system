import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text';
import { useIsSSR } from '.';

interface UseIsSSRDemoProps {
  /** Text shown while rendering on the server (and in the hydration pass). @default 'Rendered on the server' */
  serverText?: string;
  /** Text shown once rendering in the browser. @default 'Rendered in the browser' */
  clientText?: string;
}

/** Calls useIsSSR and shows which side rendered the readout. In Storybook it always renders in the browser. */
function UseIsSSRDemo({ serverText = 'Rendered on the server', clientText = 'Rendered in the browser' }: UseIsSSRDemoProps) {
  const isSSR = useIsSSR();
  return (
    <Text as="output" className="font-mono text-sm">
      isSSR: {String(isSSR)}. {isSSR ? serverText : clientText}
    </Text>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useIsSSR',
  component: UseIsSSRDemo,
  args: { serverText: 'Rendered on the server', clientText: 'Rendered in the browser' },
  parameters: {
    docs: {
      description: {
        component:
          '`useIsSSR` is true while rendering on the server and during hydration, then false, so browser-only output can be held back until after hydration without a mismatch. [React Aria: useIsSSR](https://react-aria.adobe.com/useIsSSR)',
      },
    },
  },
});

export const Default = meta.story({});
