import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text';
import { useField } from '.';

interface UseFieldDemoProps {
  /** Visible label. @default 'Email' */
  label?: string;
  /** Help text under the input. */
  description?: string;
  /** Error text, shown when isInvalid. */
  errorMessage?: string;
  /** @default false */
  isInvalid?: boolean;
}

/** Calls useField and wires a label, an input, a description and an error message by id. */
function UseFieldDemo({ label, description, errorMessage, isInvalid = false }: UseFieldDemoProps) {
  const { labelProps, fieldProps, descriptionProps, errorMessageProps } = useField({ label, description, errorMessage, isInvalid });
  return (
    <div className="flex w-64 flex-col gap-1">
      <label {...labelProps} className="text-sm text-fg">{label}</label>
      <input {...fieldProps} aria-invalid={isInvalid || undefined} className="rounded-field border border-border bg-surface px-3 py-1 text-fg aria-invalid:border-danger" />
      {description && <Text {...descriptionProps} tone="muted" size="sm">{description}</Text>}
      {isInvalid && errorMessage && <Text {...errorMessageProps} size="sm" className="text-danger">{errorMessage}</Text>}
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useField',
  component: UseFieldDemo,
  args: { label: 'Email', description: 'We only use it to sign you in.', errorMessage: 'Enter an email address, like name@example.com.', isInvalid: false },
  parameters: {
    docs: {
      description: {
        component:
          '`useField` gives a field its label, description and error message ids, and returns the props that tie them to the input with `aria-labelledby` and `aria-describedby`. [React Aria: useField](https://react-aria.adobe.com/useField)',
      },
    },
  },
});

export const Default = meta.story({});
