// ToolsPanel: the agent-tools settings page, fully controlled. `values` in, `onChange` patches out;
// where the values live (IndexedDB, extension storage, a server, a story's useState) is the consumer's
// business. Two modes: the fixed field set (web-search keys, provider, quota, shell) or fields described
// as data (`sections`) for apps whose tool settings differ.
import { useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Switch } from '@abmex/ui-v2/Switch';
import { TextField } from '@abmex/ui-v2/TextField';
import { cn } from '../cn';
import { SecretKeyInput, SegmentedControl, SettingsField, SettingsSection, type SegmentedOption } from '../_settingsParts';

export type WebSearchProvider = 'auto' | 'tavily' | 'brave' | 'duckduckgo';

export const UNLIMITED_QUOTA = Number.MAX_SAFE_INTEGER;
export const DEFAULT_QUOTA_BYTES = 50 * 1_048_576;

export const QUOTA_OPTIONS: ReadonlyArray<{ label: string; bytes: number }> = [
  { label: '10 MB', bytes: 10 * 1_048_576 },
  { label: '50 MB', bytes: 50 * 1_048_576 },
  { label: '200 MB', bytes: 200 * 1_048_576 },
  { label: '1 GB', bytes: 1024 * 1_048_576 },
  { label: 'Unlimited', bytes: UNLIMITED_QUOTA },
];

export const PROVIDER_OPTIONS: ReadonlyArray<{ id: WebSearchProvider; label: string }> = [
  { id: 'auto', label: 'Auto cascade' },
  { id: 'tavily', label: 'Tavily' },
  { id: 'brave', label: 'Brave' },
  { id: 'duckduckgo', label: 'DuckDuckGo' },
];

export interface ToolsPanelValues {
  tavilyApiKey: string;
  braveApiKey: string;
  webSearchProvider: WebSearchProvider;
  vfsQuotaBytes: number;
  shellEnabled: boolean;
}

interface FieldBase {
  /** Stable React key. Falls back to the field's index. */
  id?: string;
  /** Visible field label. Omit it to render the control bare under the section heading (give `ariaLabel` then). */
  label?: ReactNode;
  /** Accessible name of the control. Defaults to `label` when it is a string. */
  ariaLabel?: string;
  description?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedFieldSpec<T extends string | number = string | number> extends FieldBase {
  kind: 'segmented';
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  // Method syntax on purpose: a narrower setter such as `(next: 'a' | 'b') => void` stays assignable.
  onChange(next: T): void;
}

export interface ToggleFieldSpec extends FieldBase {
  kind: 'toggle';
  checked: boolean;
  onChange(next: boolean): void;
  /** State text beside the switch. @default { on: 'Enabled', off: 'Disabled' } */
  stateLabels?: { on: ReactNode; off: ReactNode };
  /** Small muted line under the state text. */
  hint?: ReactNode;
}

export interface TextFieldSpec extends FieldBase {
  kind: 'text';
  value: string;
  onChange(next: string): void;
  placeholder?: string;
  type?: 'text' | 'url' | 'email' | 'search';
  /** Commit-on-blur hook; the field itself never persists anything. */
  onBlur?: () => void;
}

export type SettingsFieldSpec = SegmentedFieldSpec | ToggleFieldSpec | TextFieldSpec;

export interface SettingsSectionSpec {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  fields: ReadonlyArray<SettingsFieldSpec>;
}

interface ToolsPanelBase extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'children'> {
  /**
   * Classes added after the identity class `abmex-ToolsPanel` and the default classes.
   * @default 'abmex-ToolsPanel'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/** The fixed field set: web-search keys, provider, quota, shell. */
export interface ToolsPanelValuesProps extends ToolsPanelBase {
  values: ToolsPanelValues;
  /** WIRING: a patch of changed fields. The consumer persists them; its storage keys stay in the app. */
  onChange: (patch: Partial<ToolsPanelValues>) => void;
  /** Which key fields are revealed, by field name. */
  revealed?: { tavily?: boolean; brave?: boolean };
  /** WIRING: toggle reveal for one key field. Omit to let the panel manage it. */
  onToggleReveal?: (field: 'tavily' | 'brave') => void;
  /** WIRING: shell-access copy. The default is generic; pass your own to name your gateway. */
  shellDescription?: ReactNode;
}

/** Fields as data: the consumer describes each section and field with its value and onChange. */
export interface ToolsPanelSectionsProps extends ToolsPanelBase {
  sections: ReadonlyArray<SettingsSectionSpec>;
}

export type ToolsPanelProps = ToolsPanelValuesProps | ToolsPanelSectionsProps;

export function ToolsPanel(props: ToolsPanelProps) {
  if ('sections' in props) {
    const { sections, className, ...dom } = props;
    return (
      <div data-slot="tools-panel" {...dom} className={cn('abmex-ToolsPanel space-y-6', className)}>
        <SectionFields sections={sections} />
      </div>
    );
  }
  const { values, onChange, revealed, onToggleReveal, shellDescription, className, ...dom } = props;
  return (
    <div data-slot="tools-panel" {...dom} className={cn('abmex-ToolsPanel space-y-6', className)}>
      <FixedFields values={values} onChange={onChange} revealed={revealed} onToggleReveal={onToggleReveal} shellDescription={shellDescription} />
    </div>
  );
}

type FixedFieldsProps = Pick<ToolsPanelValuesProps, 'values' | 'onChange'> & {
  [K in 'revealed' | 'onToggleReveal' | 'shellDescription']: ToolsPanelValuesProps[K] | undefined;
};

function FixedFields({ values, onChange, revealed, onToggleReveal, shellDescription }: FixedFieldsProps) {
  // Reveal is uncontrolled unless the consumer opts in: it is porcelain and most consumers do not want to own it.
  const [local, setLocal] = useState({ tavily: false, brave: false });
  const isRevealed = (f: 'tavily' | 'brave') => revealed?.[f] ?? local[f];
  const toggle = (f: 'tavily' | 'brave') => (onToggleReveal ? onToggleReveal(f) : setLocal((r) => ({ ...r, [f]: !r[f] })));

  return (
    <>
      <SettingsSection
        title="Web search"
        description="API keys for premium providers. Without a key the agent falls back to DuckDuckGo HTML scrape."
      >
        <div className="space-y-3">
          <SecretKeyInput
            label="Tavily API key"
            placeholder="tvly-..."
            value={values.tavilyApiKey}
            onChange={(tavilyApiKey) => onChange({ tavilyApiKey })}
            revealed={isRevealed('tavily')}
            onToggleReveal={() => toggle('tavily')}
            helpLink={{ label: 'tavily.com', url: 'https://tavily.com/' }}
          />
          <SecretKeyInput
            label="Brave Search API key"
            placeholder="BSA..."
            value={values.braveApiKey}
            onChange={(braveApiKey) => onChange({ braveApiKey })}
            revealed={isRevealed('brave')}
            onToggleReveal={() => toggle('brave')}
            helpLink={{ label: 'brave.com/search/api', url: 'https://brave.com/search/api/' }}
          />
          <SettingsField label="Default provider">
            <SegmentedControl
              options={PROVIDER_OPTIONS}
              value={values.webSearchProvider}
              onChange={(webSearchProvider) => onChange({ webSearchProvider })}
              label="Default provider"
            />
          </SettingsField>
        </div>
      </SettingsSection>

      <SettingsSection title="Virtual filesystem" description="Total storage cap for agent-written files. Per-file cap is fixed at 1 MB.">
        <SegmentedControl
          options={QUOTA_OPTIONS.map((o) => ({ id: o.bytes, label: o.label }))}
          value={values.vfsQuotaBytes}
          onChange={(vfsQuotaBytes) => onChange({ vfsQuotaBytes })}
          label="Virtual filesystem quota"
        />
      </SettingsSection>

      <SettingsSection
        title="Shell access"
        description={shellDescription ?? 'Enables shell command execution through a local gateway service, which must be running.'}
      >
        <Switch isSelected={values.shellEnabled} onChange={(shellEnabled) => onChange({ shellEnabled })}>
          <span className="flex flex-col">
            <span className="text-sm font-medium text-fg">{values.shellEnabled ? 'Enabled' : 'Disabled'}</span>
            <span className="text-xs text-fg-muted">Reload the extension after toggling.</span>
          </span>
        </Switch>
      </SettingsSection>
    </>
  );
}

const nameOf = (field: FieldBase): string | undefined => field.ariaLabel ?? (typeof field.label === 'string' ? field.label : undefined);
// exactOptionalPropertyTypes: spread an attribute only when it has a value.
const attr = (key: string, value: string | undefined) => (value === undefined ? {} : { [key]: value });

function FieldControl({ field }: { field: SettingsFieldSpec }) {
  switch (field.kind) {
    case 'segmented':
      return (
        <SegmentedControl
          options={field.options}
          value={field.value}
          onChange={(next) => field.onChange(next)}
          {...attr('label', nameOf(field))}
          disabled={field.disabled ?? false}
        />
      );
    case 'toggle': {
      const labels = field.stateLabels ?? { on: 'Enabled', off: 'Disabled' };
      return (
        <Switch isSelected={field.checked} onChange={(next) => field.onChange(next)} isDisabled={field.disabled ?? false} {...attr('aria-label', nameOf(field))}>
          <span className="flex flex-col">
            <span className="text-sm font-medium text-fg">{field.checked ? labels.on : labels.off}</span>
            {field.hint ? <span className="text-xs text-fg-muted">{field.hint}</span> : null}
          </span>
        </Switch>
      );
    }
    case 'text':
      return (
        <TextField
          className="w-full"
          value={field.value}
          onChange={(next) => field.onChange(next)}
          isDisabled={field.disabled ?? false}
          {...attr('aria-label', field.label === undefined ? field.ariaLabel : undefined)}
        >
          {field.label !== undefined ? <TextField.Label className="text-xs">{field.label}</TextField.Label> : null}
          {field.description ? <TextField.Description className="text-xs">{field.description}</TextField.Description> : null}
          <TextField.Input
            className="text-xs"
            type={field.type ?? 'text'}
            spellCheck={false}
            {...attr('placeholder', field.placeholder)}
            {...(field.onBlur ? { onBlur: field.onBlur } : {})}
          />
        </TextField>
      );
  }
}

function FieldItem({ field }: { field: SettingsFieldSpec }) {
  // A text field labels itself; a group role would only name it twice.
  if (field.kind === 'text') return <FieldControl field={field} />;
  if (field.label === undefined) {
    return (
      <div className="space-y-1">
        {field.description ? <p className="text-xs text-fg-muted">{field.description}</p> : null}
        <FieldControl field={field} />
      </div>
    );
  }
  return (
    <SettingsField label={field.label} description={field.description}>
      <FieldControl field={field} />
    </SettingsField>
  );
}

function SectionFields({ sections }: { sections: ReadonlyArray<SettingsSectionSpec> }) {
  return (
    <>
      {sections.map((section, s) => (
        <SettingsSection key={section.id ?? s} title={section.title} description={section.description}>
          <div className="space-y-3">
            {section.fields.map((field, f) => (
              <FieldItem key={field.id ?? f} field={field} />
            ))}
          </div>
        </SettingsSection>
      ))}
    </>
  );
}
