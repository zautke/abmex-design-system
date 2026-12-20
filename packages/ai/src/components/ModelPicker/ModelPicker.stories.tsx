import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ToggleButton } from '@abmex/ui-v2/ToggleButton';
import { ToggleButtonGroup } from '@abmex/ui-v2/ToggleButtonGroup';
import { ModelPicker, type ModelPickerModel, type ModelPickerProps } from './ModelPicker';

const model = (modelId: string, providerId: string, providerName: string, extra: Partial<ModelPickerModel> = {}): ModelPickerModel => ({
  id: `${providerId}::${modelId}`,
  providerId,
  providerName,
  displayName: modelId,
  ...extra,
});

const models: ModelPickerModel[] = [
  model('model-a', 'provider-a', 'Provider A'),
  model('model-b', 'provider-a', 'Provider A'),
  model('model-c-large', 'provider-a', 'Provider A'),
  model('model-d', 'provider-b', 'Provider B'),
  model('model-e', 'provider-b', 'Provider B', { disabled: true, disabledReason: 'Needs an API key' }),
];

// Controlled: the harness keeps the selection so choosing a model updates the trigger.
function Harness({ selectedModel: initial, onModelChange, ...rest }: ModelPickerProps) {
  const [selected, setSelected] = useState(initial);
  useEffect(() => setSelected(initial), [initial]);
  return (
    <div className="w-64">
      <ModelPicker
        {...rest}
        selectedModel={selected}
        onModelChange={(next) => {
          onModelChange(next);
          setSelected(next);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/AI/Status/ModelPicker',
  component: ModelPicker,
  args: { models, selectedModel: models[0] ?? null, onModelChange: fn(), disabled: false },
  argTypes: { disabled: { control: 'boolean' }, renderModelAccessory: { control: false }, className: { control: false }, ref: { control: false } },
  render: (args) => <Harness {...args} />,
});

/** Press the trigger to open the grouped list. */
export const Default = meta.story({});

export const NoSelection = meta.story({ args: { selectedModel: null } });

export const Disabled = meta.story({ args: { disabled: true } });

/** Models are present but none can be used. */
export const NoUsableModels = meta.story({
  args: {
    models: models.map((m) => ({ ...m, disabled: true, disabledReason: 'Needs an API key' })),
    selectedModel: null,
  },
});

export const NoModels = meta.story({ args: { models: [], selectedModel: null } });

/** Empty and disabled: no provider is connected. */
export const NoConnection = meta.story({ args: { models: [], selectedModel: null, disabled: true } });

export const LongModelName = meta.story({
  args: {
    models: [model('model-a-extended-context-preview-2026-01-15', 'provider-a', 'Provider A'), ...models],
    selectedModel: model('model-a-extended-context-preview-2026-01-15', 'provider-a', 'Provider A'),
  },
});

function EffortControl({ name }: { name: string }) {
  return (
    <ToggleButtonGroup aria-label={`${name} effort`} selectionMode="single" disallowEmptySelection defaultSelectedKeys={['low']}>
      <ToggleButton id="low">Low</ToggleButton>
      <ToggleButton id="high">High</ToggleButton>
    </ToggleButtonGroup>
  );
}

/**
 * With `renderModelAccessory` the picker opens as a dialog of rows, each with the
 * consumer's control (here a reasoning-effort switch on Provider A models).
 */
export const WithAccessory = meta.story({
  args: {
    renderModelAccessory: (m) => (m.providerId === 'provider-a' ? <EffortControl name={m.displayName} /> : null),
  },
});
