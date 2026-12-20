// Private building blocks of the settings family (ToolsPanel, ProviderSettingsPanel). Not exported from
// the package: generic form pieces with no ui-v2 equivalent, kept here so two components do not each
// carry a copy. A section heading, a labelled control group, a single-select segmented control and a
// password field with a reveal toggle.
import type { ReactNode } from 'react';
import { Button } from '@abmex/ui-v2/Button';
import { Link } from '@abmex/ui-v2/Link';
import { TextField } from '@abmex/ui-v2/TextField';
import { ToggleButton } from '@abmex/ui-v2/ToggleButton';
import { ToggleButtonGroup } from '@abmex/ui-v2/ToggleButtonGroup';
import { cn } from './cn';

export function SettingsSection({ title, description, children, className }: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <h3 className="mb-1 text-xs font-semibold tracking-wide text-fg-muted uppercase">{title}</h3>
      {description ? <p className="mb-3 text-xs text-fg-muted">{description}</p> : null}
      {children}
    </section>
  );
}

/** A visible label over a control that carries no native label of its own (segmented control, switch). */
export function SettingsField({ label, description, children }: { label: ReactNode; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <span className="block text-xs font-medium text-fg">{label}</span>
      {description ? <p className="text-xs text-fg-muted">{description}</p> : null}
      <div role="group" aria-label={typeof label === 'string' ? label : undefined}>{children}</div>
    </div>
  );
}

export interface SegmentedOption<T extends string | number> { id: T; label: ReactNode }

export function SegmentedControl<T extends string | number>({ options, value, onChange, label, disabled = false }: {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (next: T) => void;
  /** Accessible group name; the group has no visible label of its own. */
  label?: string;
  disabled?: boolean;
}) {
  // React Aria keys are strings; map back so onChange returns the caller's own (possibly numeric) id.
  const byKey = new Map<string, T>(options.map((o) => [String(o.id), o.id]));
  return (
    <ToggleButtonGroup
      {...(label ? { 'aria-label': label } : {})}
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

export interface SecretKeyHelpLink { label: string; url: string }

const icon = { width: '0.75rem', height: '0.75rem', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
const EyeIcon = () => (<svg {...icon}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>);
const EyeOffIcon = () => (<svg {...icon}><path d="M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 4.4-1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20" /></svg>);
const ExternalIcon = () => (<svg {...icon} width="0.625rem" height="0.625rem"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg>);

/** A labelled password field with a reveal toggle (kept out of the tab order) and an optional "get a key" link. */
export function SecretKeyInput({ label, placeholder, value, onChange, revealed, onToggleReveal, helpLink, onBlur, isDisabled = false, className }: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (next: string) => void;
  revealed: boolean;
  onToggleReveal: () => void;
  helpLink?: SecretKeyHelpLink;
  /** Commit-on-blur hook; the field itself never persists anything. */
  onBlur?: () => void;
  isDisabled?: boolean;
  className?: string;
}) {
  return (
    <TextField className={cn('w-full', className)} value={value} onChange={onChange} isDisabled={isDisabled}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <TextField.Label className="text-xs">{label}</TextField.Label>
        {helpLink ? (
          <Link href={helpLink.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-xs text-fg-muted hover:text-fg">
            {helpLink.label}
            <ExternalIcon />
          </Link>
        ) : null}
      </div>
      <div className="relative">
        <TextField.Input
          type={revealed ? 'text' : 'password'}
          {...(placeholder ? { placeholder } : {})}
          {...(onBlur ? { onBlur } : {})}
          spellCheck={false}
          autoComplete="off"
          className="w-full pr-8 font-mono text-2xs"
        />
        <Button
          variant="ghost"
          size="sm"
          excludeFromTabOrder
          isDisabled={isDisabled}
          aria-label={revealed ? `Hide ${label}` : `Show ${label}`}
          onPress={onToggleReveal}
          className="absolute inset-y-0 right-0 h-full w-8 px-0"
        >
          {revealed ? <EyeOffIcon /> : <EyeIcon />}
        </Button>
      </div>
    </TextField>
  );
}
