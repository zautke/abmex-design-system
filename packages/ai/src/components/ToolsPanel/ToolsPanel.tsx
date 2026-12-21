// ToolsPanel: the agent-tools settings page, fully controlled. `values` in, `onChange` patches out;
// where the values live (IndexedDB, extension storage, a server, a story's useState) is the consumer's
// business. Two modes: the fixed field set (web-search keys, provider, quota, shell) or fields described
// as data (`sections`) for apps whose tool settings differ.
import { useId, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { FormSection } from '@abmex/ui-v2/FormSection';
import { ExternalLinkGlyph } from '@abmex/ui-v2/Glyph';
import { Label } from '@abmex/ui-v2/Label';
import { Link } from '@abmex/ui-v2/Link';
import { SecretField } from '@abmex/ui-v2/SecretField';
import { Switch } from '@abmex/ui-v2/Switch';
import { Text } from '@abmex/ui-v2/Text';
import { TextField } from '@abmex/ui-v2/TextField';
import { ToggleButton } from '@abmex/ui-v2/ToggleButton';
import { ToggleButtonGroup } from '@abmex/ui-v2/ToggleButtonGroup';
import { cn } from '../cn';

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

export interface SegmentedOption<T extends string | number> { id: T; label: ReactNode }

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

/** One titled settings section: a ui-v2 FormSection. */
function Section({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) {
  return (
    <FormSection>
      <FormSection.Title>{title}</FormSection.Title>
      {description ? <FormSection.Description>{description}</FormSection.Description> : null}
      <FormSection.Content>{children}</FormSection.Content>
    </FormSection>
  );
}

/** A visible label (and description) over a control that carries no native label of its own (segmented control, switch). */
function LabeledGroup({ label, description, children }: { label: ReactNode; description?: ReactNode; children: (labelId: string) => ReactNode }) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-1">
      <Label id={labelId} className="text-xs">{label}</Label>
      {description ? <Text as="p" tone="muted" className="text-xs">{description}</Text> : null}
      {children(labelId)}
    </div>
  );
}

/** A single-select ToggleButtonGroup. React Aria keys are strings; map back so onChange returns the caller's own (possibly numeric) id. */
function Segmented<T extends string | number>({ options, value, onChange, label, labelledBy, disabled = false }: {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (next: T) => void;
  /** Accessible group name when no visible label names it. */
  label?: string | undefined;
  labelledBy?: string | undefined;
  disabled?: boolean;
}) {
  const byKey = new Map<string, T>(options.map((o) => [String(o.id), o.id]));
  return (
    <ToggleButtonGroup
      {...(labelledBy ? { 'aria-labelledby': labelledBy } : label ? { 'aria-label': label } : {})}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[String(value)]}
      onSelectionChange={(keys) => {
        for (const key of keys) {
          const next = byKey.get(String(key));
          if (next !== undefined) return onChange(next);
        }
      }}
      isDisabled={disabled}
      className="flex-wrap"
    >
      {options.map((o) => (
        <ToggleButton key={String(o.id)} id={String(o.id)} size="sm">{o.label}</ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/** An API-key SecretField with its "get a key" link as a sibling. */
function KeyField({ label, placeholder, value, onChange, isRevealed, onRevealChange, helpLink }: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
  isRevealed: boolean | undefined;
  onRevealChange: () => void;
  helpLink: { label: string; url: string };
}) {
  return (
    <div className="flex flex-col gap-1">
      <SecretField
        label={label}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        {...(isRevealed === undefined ? {} : { isRevealed })}
        onRevealChange={onRevealChange}
      />
      <Link href={helpLink.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 self-end text-xs text-fg-muted hover:text-fg">
        {helpLink.label}
        <ExternalLinkGlyph className="size-2.5" />
      </Link>
    </div>
  );
}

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
  // Reveal is the SecretField's own unless the consumer passes `revealed` (it is porcelain: most consumers do not own it).
  const reveal = (field: 'tavily' | 'brave') => ({ isRevealed: revealed?.[field], onRevealChange: () => onToggleReveal?.(field) });

  return (
    <>
      <Section
        title="Web search"
        description="API keys for premium providers. Without a key the agent falls back to DuckDuckGo HTML scrape."
      >
        <KeyField
          label="Tavily API key"
          placeholder="tvly-..."
          value={values.tavilyApiKey}
          onChange={(tavilyApiKey) => onChange({ tavilyApiKey })}
          {...reveal('tavily')}
          helpLink={{ label: 'tavily.com', url: 'https://tavily.com/' }}
        />
        <KeyField
          label="Brave Search API key"
          placeholder="BSA..."
          value={values.braveApiKey}
          onChange={(braveApiKey) => onChange({ braveApiKey })}
          {...reveal('brave')}
          helpLink={{ label: 'brave.com/search/api', url: 'https://brave.com/search/api/' }}
        />
        <LabeledGroup label="Default provider">
          {(labelId) => (
            <Segmented
              options={PROVIDER_OPTIONS}
              value={values.webSearchProvider}
              onChange={(webSearchProvider) => onChange({ webSearchProvider })}
              labelledBy={labelId}
            />
          )}
        </LabeledGroup>
      </Section>

      <Section title="Virtual filesystem" description="Total storage cap for agent-written files. Per-file cap is fixed at 1 MB.">
        <Segmented
          options={QUOTA_OPTIONS.map((o) => ({ id: o.bytes, label: o.label }))}
          value={values.vfsQuotaBytes}
          onChange={(vfsQuotaBytes) => onChange({ vfsQuotaBytes })}
          label="Virtual filesystem quota"
        />
      </Section>

      <Section
        title="Shell access"
        description={shellDescription ?? 'Enables shell command execution through a local gateway service, which must be running.'}
      >
        <Switch isSelected={values.shellEnabled} onChange={(shellEnabled) => onChange({ shellEnabled })}>
          <span className="flex flex-col">
            <span className="text-sm font-medium text-fg">{values.shellEnabled ? 'Enabled' : 'Disabled'}</span>
            <span className="text-xs text-fg-muted">Reload the extension after toggling.</span>
          </span>
        </Switch>
      </Section>
    </>
  );
}

const nameOf = (field: FieldBase): string | undefined => field.ariaLabel ?? (typeof field.label === 'string' ? field.label : undefined);
// exactOptionalPropertyTypes: spread an attribute only when it has a value.
const attr = (key: string, value: string | undefined) => (value === undefined ? {} : { [key]: value });

/** `labelId`: the visible label's id, when the item has one; it names a segmented control. */
function FieldControl({ field, labelId }: { field: SettingsFieldSpec; labelId?: string | undefined }) {
  switch (field.kind) {
    case 'segmented':
      return (
        <Segmented
          options={field.options}
          value={field.value}
          onChange={(next) => field.onChange(next)}
          label={nameOf(field)}
          labelledBy={field.ariaLabel ? undefined : labelId}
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
      <div className="flex flex-col gap-1">
        {field.description ? <Text as="p" tone="muted" className="text-xs">{field.description}</Text> : null}
        <FieldControl field={field} />
      </div>
    );
  }
  return (
    <LabeledGroup label={field.label} description={field.description}>
      {(labelId) => <FieldControl field={field} labelId={labelId} />}
    </LabeledGroup>
  );
}

function SectionFields({ sections }: { sections: ReadonlyArray<SettingsSectionSpec> }) {
  return (
    <>
      {sections.map((section, s) => (
        <Section key={section.id ?? s} title={section.title} description={section.description}>
          {section.fields.map((field, f) => (
            <FieldItem key={field.id ?? f} field={field} />
          ))}
        </Section>
      ))}
    </>
  );
}
