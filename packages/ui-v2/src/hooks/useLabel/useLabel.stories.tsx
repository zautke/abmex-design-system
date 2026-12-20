import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text';
import { useLabel } from '.';

interface UseLabelDemoProps {
  /** Visible label. Leave empty to see the aria-label fallback. @default 'Display name' */
  label?: string;
  /** Used when there is no visible label. */
  'aria-label'?: string;
}

/** Calls useLabel and connects a visible label to an input (or falls back to aria-label). */
function UseLabelDemo({ label, 'aria-label': ariaLabel }: UseLabelDemoProps) {
  const { labelProps, fieldProps } = useLabel({ label: label || undefined, 'aria-label': ariaLabel });
  return (
    <div className="flex w-64 flex-col gap-1">
      {label && <label {...labelProps} className="text-sm text-fg">{label}</label>}
      <input {...fieldProps} className="rounded-field border border-border bg-surface px-3 py-1 text-fg" />
      <Text as="output" tone="muted" className="font-mono text-sm">
        {fieldProps['aria-labelledby'] ? 'labelled by the <label>' : `aria-label: ${fieldProps['aria-label'] ?? 'none'}`}
      </Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useLabel',
  component: UseLabelDemo,
  args: { label: 'Display name', 'aria-label': 'Display name' },
  parameters: {
    docs: {
      description: {
        component:
          '`useLabel` gives a label and its field matching ids so the field is named by the label; with no visible label it passes `aria-label` through instead. [React Aria: useLabel](https://react-aria.adobe.com/useLabel)',
      },
    },
  },
});

export const Default = meta.story({});
