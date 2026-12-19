import preview from '@abmex/storybook/preview';
import { useRef, useState } from 'react';
import { UNSAFE_PortalProvider } from 'react-aria/PortalProvider';
import { Button } from '../../components/Button';
import { Text } from '../../components/Text';
import { useUNSAFE_PortalContext } from '.';

function Reader() {
  const { getContainer } = useUNSAFE_PortalContext();
  const [found, setFound] = useState('press Resolve');
  const resolve = () => {
    const el = getContainer?.();
    setFound(getContainer ? `getContainer() returned <${el?.tagName.toLowerCase()} id="${el?.id}">` : 'no getContainer: overlays portal to document.body');
  };
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onPress={resolve}>Resolve</Button>
      <Text as="output" tone="muted" className="font-mono text-sm">{found}</Text>
    </div>
  );
}

interface UseUNSAFE_PortalContextDemoProps {
  /** Wrap the reader in UNSAFE_PortalProvider with a container of its own. @default true */
  withProvider?: boolean;
}

/** Calls useUNSAFE_PortalContext under an optional UNSAFE_PortalProvider and shows the container overlays would portal into. */
function UseUNSAFE_PortalContextDemo({ withProvider = true }: UseUNSAFE_PortalContextDemoProps) {
  const container = useRef<HTMLDivElement>(null);
  return (
    <div className="flex flex-col items-start gap-2">
      {withProvider ? <UNSAFE_PortalProvider getContainer={() => container.current}><Reader /></UNSAFE_PortalProvider> : <Reader />}
      <div ref={container} id="hooks-portal-container" className="rounded-base border border-dashed border-border px-4 py-2 text-sm text-fg-muted">Portal container</div>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useUNSAFE_PortalContext',
  component: UseUNSAFE_PortalContextDemo,
  args: { withProvider: true },
  parameters: {
    docs: {
      description: {
        component:
          '`useUNSAFE_PortalContext` reads the `getContainer` function set by the nearest `UNSAFE_PortalProvider`, which decides where overlays are portalled. The UNSAFE prefix is React Aria\'s: the API may change. [React Aria: PortalProvider](https://react-aria.adobe.com/PortalProvider)',
      },
    },
  },
});

export const Default = meta.story({});
