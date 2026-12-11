import preview from '@abmex/storybook/preview';
import type { ReactNode } from 'react';
import { Text } from '../../components/Text/Text';
import { useRenderProps, type RenderProps } from './index';

interface StatusRenderProps { isActive: boolean }
interface StatusProps extends RenderProps<StatusRenderProps> { isActive: boolean }

/** A component with React Aria's render-props API: className, style and children may be functions of its state. */
function Status({ isActive, ...props }: StatusProps) {
  const renderProps = useRenderProps({ ...props, values: { isActive }, defaultClassName: 'abmex-Status', defaultChildren: isActive ? 'Active' : 'Idle' });
  return <div {...renderProps} data-active={isActive || undefined} />;
}

function RenderPropsDemo({ isActive, label }: { isActive: boolean; label: string }) {
  return (
    <div className="grid max-w-80 gap-2">
      <Status
        isActive={isActive}
        className={({ isActive: active, defaultClassName }) => `${defaultClassName} rounded-base border px-3 py-2 ${active ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border bg-surface-2 text-fg-muted'}`}
      >
        {({ isActive: active, defaultChildren }) => `${label}: ${active ? 'running' : 'stopped'} (default text: ${String(defaultChildren)})`}
      </Status>
      <Status isActive={isActive} className="rounded-base border border-border px-3 py-2" />
      <Text tone="muted" size="sm">First: className and children are functions of isActive. Second: plain values and the default children.</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useRenderProps',
  args: { isActive: true, label: 'Sync' },
  parameters: {
    docs: {
      description: {
        component: `**useRenderProps** gives a component of your own React Aria's render-props API: \`className\`, \`style\` and \`children\` may each be a value or a function of the component's state (\`values\`), and the functions also receive \`defaultClassName\`, \`defaultStyle\` and \`defaultChildren\`. Spread the result (\`className\`, \`style\`, \`children\`, \`data-rac\`) on the element. ABMEX components use the same mechanism through RAC.

From React Aria Components (\`react-aria-components/useRenderProps\`), re-exported unchanged by \`@abmex/ui-v2\` with its \`RenderProps\` and \`StyleRenderProps\` types. React Aria docs: [Hooks, supporting render props](https://react-aria.adobe.com/hooks#supporting-render-props).

\`\`\`tsx
const renderProps = useRenderProps({ ...props, values: { isActive }, defaultClassName: 'abmex-Status' });
return <div {...renderProps} />;
\`\`\``,
      },
    },
  },
  render: ({ isActive, label }) => <RenderPropsDemo isActive={isActive} label={label} />,
});

export const Default = meta.story({});
