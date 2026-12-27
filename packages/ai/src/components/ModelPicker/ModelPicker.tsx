// ModelPicker: choose one model from an already-flattened, already-composite-keyed list. The
// consumer owns provider probing, model discovery and persisting the selection; this view never
// fetches. Selection round-trips through the composite id ("provider-a::model-a"), the only key
// unique across providers.
//
// Without `renderModelAccessory` it is a ui-v2 Select (a listbox grouped by provider). With it, it
// is a popover dialog of rows (model button + the consumer's accessory), because a listbox option
// must not contain interactive controls.
import { Fragment, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Button } from '@abmex/ui-v2/Button';
import { Dialog, DialogTrigger } from '@abmex/ui-v2/Dialog';
import { Header } from '@abmex/ui-v2/Header';
import { ListBox } from '@abmex/ui-v2/ListBox';
import { Popover } from '@abmex/ui-v2/Popover';
import { Select } from '@abmex/ui-v2/Select';
import { Separator } from '@abmex/ui-v2/Separator';
import { Text } from '@abmex/ui-v2/Text';
import { cn } from '../cn';

/**
 * One selectable model. Structurally satisfied by the consumer's own model type; extra fields
 * pass through `onModelChange` untouched.
 */
export interface ModelPickerModel {
  /** Composite key: "provider-a::model-a". */
  id: string;
  providerId: string;
  providerName: string;
  displayName: string;
  disabled?: boolean | undefined;
  /** Why the model cannot be used (missing key, no tool support, ...). Shown beside it. */
  disabledReason?: string | undefined;
}

export interface ModelPickerProps<M extends ModelPickerModel = ModelPickerModel>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onChange'> {
  models: M[];
  selectedModel: M | null;
  onModelChange: (model: M) => void;
  disabled?: boolean;
  /**
   * Per-model control rendered at the end of that model's row (for example a reasoning-effort
   * switch). Return null for models without one. The consumer owns the state; this view only
   * places the node. When given, the picker renders as a popover dialog of rows.
   */
  renderModelAccessory?: (model: M) => ReactNode;
  /**
   * Classes added after the identity class `abmex-ModelPicker` and the default classes.
   * @default 'abmex-ModelPicker'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

const NOTE = 'text-xs text-fg-muted';

export function ModelPicker<M extends ModelPickerModel = ModelPickerModel>({
  models,
  selectedModel,
  onModelChange,
  disabled = false,
  renderModelAccessory,
  className,
  ...props
}: ModelPickerProps<M>) {
  const [open, setOpen] = useState(false);
  const typeahead = useRef({ text: '', at: 0 });
  const root = cn('abmex-ModelPicker w-full', className);

  if (models.length === 0) {
    return (
      <div
        data-slot="model-picker"
        data-state="empty"
        {...props}
        className={cn('abmex-ModelPicker rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs text-fg-muted', className)}
      >
        {disabled ? 'No connection — configure a provider in Settings…' : 'No models found'}
      </div>
    );
  }

  const placeholder = models.some((m) => !m.disabled) ? 'Select a model…' : 'No usable models — open Settings';

  // Group by provider, preserving first-seen provider order; models sorted by name inside a group.
  const groups = new Map<string, M[]>();
  for (const model of models) groups.set(model.providerId, [...(groups.get(model.providerId) ?? []), model]);
  const groupEntries = [...groups.entries()].map(([providerId, list]) => ({
    providerId,
    providerName: list[0]!.providerName,
    models: [...list].sort((a, b) => a.displayName.localeCompare(b.displayName)),
  }));

  if (renderModelAccessory) {
    // Listbox-like keyboard model over the row buttons (a listbox option cannot hold the
    // accessory): ArrowUp/Down, Home/End and type-to-find move between models; Tab still reaches
    // each row's accessory. Keys pressed inside an accessory are left to it.
    const onRowsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      const current = target.closest<HTMLElement>('[data-model-option]');
      if (!current) return;
      const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-model-option]:not([disabled])'));
      const index = options.indexOf(current);
      let next: HTMLElement | undefined;
      if (event.key === 'ArrowDown') next = options[Math.min(index + 1, options.length - 1)];
      else if (event.key === 'ArrowUp') next = options[Math.max(index - 1, 0)];
      else if (event.key === 'Home') next = options[0];
      else if (event.key === 'End') next = options[options.length - 1];
      else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const now = Date.now();
        const t = typeahead.current;
        t.text = (now - t.at > 600 ? '' : t.text) + event.key.toLowerCase();
        t.at = now;
        next = options.find((o) => (o.dataset.modelOption ?? '').toLowerCase().startsWith(t.text));
      } else return;
      event.preventDefault();
      next?.focus();
    };

    return (
      <div data-slot="model-picker" data-variant="dialog" {...props} className={root}>
        <DialogTrigger isOpen={open} onOpenChange={setOpen}>
          <Button
            variant="outline"
            aria-label={`${selectedModel?.displayName ?? placeholder} — Select model`}
            className="w-full justify-between text-xs"
            isDisabled={disabled}
          >
            <span className="truncate">{selectedModel?.displayName ?? placeholder}</span>
            <span aria-hidden="true">▾</span>
          </Button>
          <Popover placement="bottom start" className="max-h-[70vh] w-[min(32rem,calc(100vw-1rem))] overflow-auto">
            <Dialog aria-label="Select model" className="gap-0 p-1">
              <div onKeyDown={onRowsKeyDown}>
                {groupEntries.map((group, index) => (
                  <section key={group.providerId} aria-label={group.providerName}>
                    {index > 0 && <Separator />}
                    <Header>{group.providerName}</Header>
                    {group.models.map((model) => {
                      const accessory = renderModelAccessory(model);
                      const selected = selectedModel?.id === model.id;
                      return (
                        <div key={model.id} className="flex items-center gap-2 rounded-base px-1 py-0.5">
                          <Button
                            aria-current={selected}
                            autoFocus={selected}
                            data-model-option={model.displayName}
                            variant={selected ? 'outline' : 'ghost'}
                            size="sm"
                            className="min-w-0 flex-1 justify-start text-xs"
                            isDisabled={model.disabled ?? false}
                            onPress={() => {
                              onModelChange(model);
                              setOpen(false);
                            }}
                          >
                            <span className="truncate">{model.displayName}</span>
                            {model.disabled && model.disabledReason ? <span className={cn('ml-2', NOTE)}>{model.disabledReason}</span> : null}
                          </Button>
                          {accessory ? <div className="shrink-0">{accessory}</div> : null}
                        </div>
                      );
                    })}
                  </section>
                ))}
              </div>
            </Dialog>
          </Popover>
        </DialogTrigger>
      </div>
    );
  }

  return (
    <div data-slot="model-picker" data-variant="select" {...props} className={root}>
      <Select
        aria-label="Select model"
        className="w-full"
        placeholder={placeholder}
        selectedKey={selectedModel?.id ?? null}
        onSelectionChange={(key) => {
          const model = models.find((candidate) => candidate.id === key);
          if (model) onModelChange(model);
        }}
        disabledKeys={models.filter((m) => m.disabled).map((m) => m.id)}
        isDisabled={disabled}
      >
        <Select.Trigger className="text-xs">
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <Select.ListBox>
            {groupEntries.map((group, index) => (
              <Fragment key={group.providerId}>
                {index > 0 && <Separator />}
                <ListBox.Section id={group.providerId}>
                  <Header>{group.providerName}</Header>
                  {group.models.map((model) => (
                    <ListBox.Item key={model.id} id={model.id} textValue={model.displayName} className="flex-col items-start gap-0 py-1">
                      <Text slot="label">{model.displayName}</Text>
                      {/* `disabledReason` is why the option is greyed out; a listbox item can carry it. */}
                      {model.disabled && model.disabledReason ? (
                        <Text slot="description" className={cn('block', NOTE)}>
                          {model.disabledReason}
                        </Text>
                      ) : null}
                    </ListBox.Item>
                  ))}
                </ListBox.Section>
              </Fragment>
            ))}
          </Select.ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}
