// ThemeEditor: a compound with no RAC counterpart: the theme editing panel
// (ported from @abmex/ui v1 ThemeEditorPanel). It is plumbing-free: every
// read and write goes through props (the host owns persistence), and it is
// built from ABMEX components only: Heading, Text, Button, IconButton,
// Select, TextField, SearchField, Disclosure, Dialog in a Popover, and
// ColorSystem. The palette engine it edits with (themePalette.ts, culori)
// ships from this subpath too; the package root re-exports none of it.
//
// v1's ThemeEditorButton is not rebuilt: its job is a ToggleButton holding
// an Icon (CCC-6, as for ButtonGroup and SegmentedControl).
import { useMemo, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Button } from '../Button/Button';
import { ColorSystem } from '../ColorSystem/ColorSystem';
import { Dialog, DialogTrigger } from '../Dialog/Dialog';
import { Disclosure } from '../Disclosure/Disclosure';
import { Heading } from '../Heading/Heading';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import { ListBox } from '../ListBox/ListBox';
import { Popover } from '../Popover/Popover';
import { SearchField } from '../SearchField/SearchField';
import { Select } from '../Select/Select';
import { Text } from '../Text/Text';
import { TextField } from '../TextField/TextField';
import { parseSemanticVariables, type SemanticVariable } from './semanticVariables';
import { COLOR_FAMILIES, DEFAULT_LCH, type ColorFamily, type ColorLCH, type Theme } from './theme';
import { FAMILY_FILL_INK, FAMILY_ROLE_DEFAULTS, formatOklch, isFamilyDefault, parseColorToLch, roleVar } from './themePalette';

/** ThemeEditor's look as a recipe, one function per part (OD-1). */
export const themeEditorVariants = tv({
  slots: {
    root: 'flex h-full w-full max-w-88 shrink-0 flex-col overflow-hidden border-s border-border bg-surface p-4 font-sans text-fg-strong',
    header: 'mb-4 flex shrink-0 flex-col gap-3 border-b border-border pb-4',
    titleBar: 'flex items-center justify-between gap-2',
    themeBar: 'flex flex-wrap items-end gap-1',
    status: 'text-2xs text-fg-muted',
    body: 'flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pe-1 pb-4',
    section: 'flex flex-col gap-3',
    row: 'flex flex-col gap-2 rounded-base border border-border bg-surface-2 p-2.5 transition-colors duration-fast hover:border-border-strong',
    rowName: 'truncate font-mono text-2xs text-fg',
    rowNote: 'truncate font-mono text-2xs text-fg-muted',
    rowControls: 'flex items-center justify-between gap-2 [&_input]:font-mono [&_input]:text-2xs',
    swatch: 'size-5 min-w-0 shrink-0 rounded-base border border-border-strong p-0',
    roles: 'mt-1.5 flex flex-col gap-1',
    role: 'flex items-center gap-1.5 font-mono text-2xs text-fg-muted',
    roleSwatch: 'size-3 shrink-0 rounded-base border border-border-strong',
    roleName: 'break-all',
    themeSelect: 'min-w-0 flex-1',
    nameForm: 'flex flex-col gap-2',
    count: 'font-mono text-2xs text-fg-muted',
    rowText: 'flex min-w-0 flex-col',
    field: 'min-w-0 flex-1',
    drivesTrigger: 'h-auto justify-start px-0 font-mono text-2xs text-fg-muted',
    drivesPanel: 'p-0',
    pickerDialog: 'p-0',
  },
});
const styles = themeEditorVariants();

export type ThemeEditorOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ThemeEditor?: ThemeEditorOwnProps }
}

export interface ThemeEditorProps extends Omit<HTMLAttributes<HTMLElement>, 'children'>, ThemeEditorOwnProps {
  /**
   * Classes added after the identity class `abmex-ThemeEditor` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ThemeEditor'
   */
  className?: string;
  ref?: Ref<HTMLElement>;
  onClose: () => void;
  /** CSS whose `--color-*` declarations seed the semantic-variable list (`import css from '@abmex/themes/…css?raw'`). */
  cssText: string;
  /** Per-family OKLCH anchors (see `DEFAULT_LCH`). */
  colors: Record<ColorFamily, ColorLCH>;
  setColors: (next: Record<ColorFamily, ColorLCH>) => void;
  overrides: Record<string, string>;
  setOverrides: (next: Record<string, string>) => void;
  /** Set one family's anchor; every role the family drives follows, in both twins. */
  handleFamilyChange: (family: ColorFamily, color: ColorLCH) => void;
  /** Restore the active theme in one write; without it, Reset all calls `setColors(DEFAULT_LCH)` and `setOverrides({})`. */
  onResetAll?: () => void;
  handleOverrideChange: (name: string, value: string) => void;
  themes: Theme[];
  activeTheme: Theme;
  setActiveThemeId: (id: string) => void;
  saveNewTheme: (name: string) => void;
  deleteTheme: (id: string) => void;
  renameTheme: (id: string, name: string) => void;
  /** Short status beside the theme picker ("restoring…", "not saved"); hidden when empty. */
  themeStatus?: string;
}

const GROUP_LABELS: Record<string, string> = { heroui: 'HeroUI bridge', md: 'Markdown', conn: 'Connection', oocm: 'Out-of-context message', phosphor: 'Phosphor' };
const groupLabel = (group: string) => GROUP_LABELS[group] ?? group.charAt(0).toUpperCase() + group.slice(1);

/** Which family, if any, drives a Phosphor role. */
const ROLE_FAMILY: Record<string, ColorFamily> = Object.fromEntries(
  COLOR_FAMILIES.flatMap((family) => Object.keys(FAMILY_ROLE_DEFAULTS[family]).map((role) => [roleVar(role), family] as const)),
);

/**
 * Resolve a token default (a `var()` chain, `color-mix()`, a fallback) to a
 * concrete colour by letting the CSS engine compute it on a probe element.
 * Anything it cannot compute, or a non-browser environment, returns the input.
 */
function resolveColorValue(value: string): string {
  if (typeof document === 'undefined' || !value) return value;
  const probe = document.createElement('span');
  probe.style.color = value;
  if (!probe.style.color) return value;
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  document.documentElement.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved || value;
}

const svg = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ICONS = {
  close: svg('M4 4l8 8M12 4l-8 8'),
  plus: svg('M8 3v10M3 8h10'),
  rename: svg('M10.5 2.5l3 3L6 13H3v-3z'),
  remove: svg('M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5'),
  reset: svg('M13 8a5 5 0 1 1-1.5-3.5M13 3v3h-3'),
};

export function ThemeEditor(input: ThemeEditorProps) {
  const {
    onClose, cssText, colors, setColors, overrides, setOverrides, handleFamilyChange, onResetAll, handleOverrideChange,
    themes, activeTheme, setActiveThemeId, saveNewTheme, deleteTheme, renameTheme, themeStatus, unstyled, className, ...props
  } = useDefaults('ThemeEditor', input);
  const s = (slot: keyof typeof styles) => (unstyled ? undefined : styles[slot]());
  const semanticVars = useMemo(() => parseSemanticVariables(cssText), [cssText]);
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const groups = useMemo(() => {
    const map = new Map<string, SemanticVariable[]>();
    for (const v of semanticVars) {
      if (query && !v.name.toLowerCase().includes(query)) continue;
      (map.get(v.group) ?? map.set(v.group, []).get(v.group)!).push(v);
    }
    // Phosphor roles first: they are what the components read.
    return [...map.entries()].sort(([a], [b]) => Number(b === 'phosphor') - Number(a === 'phosphor'));
  }, [semanticVars, query]);
  const [openPicker, setOpenPicker] = useState<string | null>(null);
  const picker = (key: string) => ({ open: openPicker === key, onOpenChange: (open: boolean) => setOpenPicker(open ? key : null) });

  return (
    <section data-slot="theme-editor" {...props} aria-label={props['aria-label'] ?? 'Theme editor'} className={cn('abmex-ThemeEditor', s('root'), className)}>
      <header data-slot="theme-editor-header" className={cn('abmex-ThemeEditor-Header', s('header'))}>
        <div className={s('titleBar')}>
          <Heading level={2} size="lg" unstyled={unstyled}>Theme editor</Heading>
          <IconButton label="Close theme editor" icon={ICONS.close} onPress={onClose} unstyled={unstyled} />
        </div>
        <div className={s('themeBar')}>
          <Select
            aria-label="Theme"
            className={s('themeSelect')}
            unstyled={unstyled}
            selectedKey={activeTheme.id}
            onSelectionChange={(key) => key != null && setActiveThemeId(String(key))}
          >
            <Select.Trigger size="sm" variant="outline">
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <Select.ListBox items={themes}>{(theme) => <ListBox.Item id={theme.id}>{theme.name}</ListBox.Item>}</Select.ListBox>
            </Select.Popover>
          </Select>
          <NameDialog label="New theme" icon={ICONS.plus} submit="Create" unstyled={unstyled} styles={s} onSubmit={saveNewTheme} />
          <NameDialog
            label="Rename theme"
            icon={ICONS.rename}
            submit="Rename"
            initial={activeTheme.name}
            isDisabled={activeTheme.isDefault}
            unstyled={unstyled}
            styles={s}
            onSubmit={(name) => renameTheme(activeTheme.id, name)}
          />
          <IconButton label="Delete theme" icon={ICONS.remove} isDisabled={activeTheme.isDefault} onPress={() => deleteTheme(activeTheme.id)} unstyled={unstyled} />
          {themeStatus && <span role="status" className={s('status')}>{themeStatus}</span>}
        </div>
        <Button
          variant="outline"
          size="sm"
          unstyled={unstyled}
          onPress={() => {
            if (onResetAll) onResetAll();
            else {
              setColors(DEFAULT_LCH);
              setOverrides({});
            }
          }}
        >
          <Icon size="sm" unstyled={unstyled}>{ICONS.reset}</Icon>
          Reset all
        </Button>
      </header>

      <div data-slot="theme-editor-body" className={cn('abmex-ThemeEditor-Body', s('body'))}>
        {/* A family is one OKLCH anchor; every Phosphor role it drives follows it, in both twins. */}
        <div className={s('section')}>
          <Heading level={3} size="sm" unstyled={unstyled}>Palette</Heading>
          <Text as="p" size="sm" tone="muted" unstyled={unstyled}>Each family drives its Phosphor roles in both twins. Lightness, chroma and hue all apply.</Text>
          <div role="group" aria-label="Palette families" className={s('section')}>
            {COLOR_FAMILIES.map((family) => {
              const color = colors[family] ?? DEFAULT_LCH[family];
              const isSet = !isFamilyDefault(family, color);
              const ink = FAMILY_FILL_INK[family]?.ink;
              const roles = [...Object.keys(FAMILY_ROLE_DEFAULTS[family]), ...(ink ? [ink] : [])].map(roleVar);
              return (
                <ColorRow
                  key={family}
                  name={family}
                  label={family}
                  note={`drives ${roles.length} roles`}
                  drives={roles}
                  value={isSet ? formatOklch(color) : ''}
                  placeholder={formatOklch(DEFAULT_LCH[family])}
                  pickerColor={formatOklch(color)}
                  swatch={formatOklch(color)}
                  isColor
                  isSet={isSet}
                  validate={(text) => parseColorToLch(text) !== null}
                  onChange={(text) => {
                    const lch = parseColorToLch(text);
                    if (lch) handleFamilyChange(family, lch);
                  }}
                  onClear={() => handleFamilyChange(family, DEFAULT_LCH[family])}
                  unstyled={unstyled}
                  styles={s}
                  {...picker(`family:${family}`)}
                />
              );
            })}
          </div>
        </div>

        <div className={s('section')}>
          <Heading level={3} size="sm" unstyled={unstyled}>Semantic variables</Heading>
          <Text as="p" size="sm" tone="muted" unstyled={unstyled}>Override one token. An override beats its family in every twin.</Text>
          <SearchField aria-label="Filter variables" value={filter} onChange={setFilter} unstyled={unstyled}>
            <SearchField.Input placeholder="Filter variables…" />
          </SearchField>
          <div role="group" aria-label="Semantic variable groups" className={s('section')}>
            {groups.map(([group, vars]) => {
              const set = vars.filter((v) => overrides[v.name]).length;
              return (
                // Remounted when filtering starts or stops: a filter opens every matching group.
                <Disclosure key={`${group}:${query ? 'filtered' : 'all'}`} defaultExpanded={Boolean(query)} unstyled={unstyled} data-group={group}>
                  <Disclosure.Heading level={4} size="sm">
                    <Disclosure.Trigger size="sm">
                      <span>{groupLabel(group)}</span>
                      <span className={s('count')}>{set > 0 && `${set} set · `}{vars.length}</span>
                    </Disclosure.Trigger>
                  </Disclosure.Heading>
                  <Disclosure.Panel>
                    <div className={s('section')}>
                      {vars.map((v) => {
                        const family = ROLE_FAMILY[v.name];
                        const follows = family && !isFamilyDefault(family, colors[family] ?? DEFAULT_LCH[family]);
                        return (
                          <ColorRow
                            key={v.name}
                            name={v.name}
                            label={v.name.replace('--color-', '')}
                            note={follows ? `follows ${family} family` : v.defaultVal}
                            value={overrides[v.name] || ''}
                            placeholder={v.defaultVal}
                            // Seed the picker from the live value (family edits included), not the stylesheet default.
                            pickerColor={overrides[v.name] || `var(${v.name})`}
                            swatch={overrides[v.name] || `var(${v.name})`}
                            isColor={v.isColor}
                            isSet={Boolean(overrides[v.name])}
                            onChange={(text) => handleOverrideChange(v.name, text)}
                            onClear={() => handleOverrideChange(v.name, '')}
                            unstyled={unstyled}
                            styles={s}
                            {...picker(v.name)}
                          />
                        );
                      })}
                    </div>
                  </Disclosure.Panel>
                </Disclosure>
              );
            })}
            {groups.length === 0 && <Text as="p" size="sm" tone="muted" unstyled={unstyled}>No variables match “{filter}”.</Text>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** An icon button that opens a small form asking for a theme name. */
function NameDialog({ label, icon, submit, initial = '', isDisabled, unstyled, styles: s, onSubmit }: {
  label: string;
  icon: ReactNode;
  submit: string;
  initial?: string;
  isDisabled?: boolean;
  unstyled?: boolean;
  styles: (slot: keyof typeof styles) => string | undefined;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState(initial);
  return (
    <DialogTrigger onOpenChange={(open) => open && setName(initial)}>
      <IconButton label={label} icon={icon} isDisabled={isDisabled} unstyled={unstyled} />
      <Popover placement="bottom start" unstyled={unstyled}>
        <Dialog aria-label={label} unstyled={unstyled}>
          {({ close }) => (
            <form
              className={s('nameForm')}
              onSubmit={(event) => {
                event.preventDefault();
                if (!name.trim()) return;
                onSubmit(name.trim());
                close();
              }}
            >
              <TextField autoFocus value={name} onChange={setName} isRequired unstyled={unstyled}>
                <TextField.Label>Theme name</TextField.Label>
                <TextField.Input />
              </TextField>
              <Button type="submit" size="sm" unstyled={unstyled}>{submit}</Button>
            </form>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}

interface ColorRowProps {
  name: string;
  label: string;
  note: string;
  /** Roles this colour drives, listed in a disclosure with each one's live value. */
  drives?: string[];
  /** Committed value; '' when not set. */
  value: string;
  placeholder: string;
  /** Any CSS colour the picker can resolve (`var()` allowed). */
  pickerColor: string;
  swatch: string;
  isColor: boolean;
  isSet: boolean;
  /** Text is committed only when this accepts it; otherwise it stays a local draft. */
  validate?: (text: string) => boolean;
  onChange: (text: string) => void;
  onClear: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unstyled?: boolean;
  styles: (slot: keyof typeof styles) => string | undefined;
}

/** One editable colour: text field, swatch opening the full ColorSystem, Clear. Families and tokens share it. */
function ColorRow({ name, label, note, drives, value, placeholder, pickerColor, swatch, isColor, isSet, validate, onChange, onClear, open, onOpenChange, unstyled, styles: s }: ColorRowProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div data-slot="theme-editor-row" data-color-row={name} className={cn('abmex-ThemeEditor-Row', s('row'))}>
      <div className={s('rowText')}>
        <span className={s('rowName')} title={name}>{label}</span>
        {drives ? (
          <Disclosure unstyled={unstyled}>
            <Disclosure.Trigger size="sm" variant="ghost" className={s('drivesTrigger')}>
              {note}
              <Disclosure.Indicator />
            </Disclosure.Trigger>
            <Disclosure.Panel className={s('drivesPanel')}>
              <ul aria-label={`Roles driven by ${name}`} className={s('roles')}>
                {drives.map((role) => (
                  <li key={role} className={s('role')}>
                    <span aria-hidden="true" className={s('roleSwatch')} style={{ background: `var(${role})` }} />
                    <span className={s('roleName')}>{role}</span>
                  </li>
                ))}
              </ul>
            </Disclosure.Panel>
          </Disclosure>
        ) : (
          <span className={s('rowNote')} title={note}>{note}</span>
        )}
      </div>
      <div className={s('rowControls')}>
        <TextField
          aria-label={`Override ${name}`}
          className={s('field')}
          unstyled={unstyled}
          value={draft ?? value}
          isInvalid={draft !== null}
          validationBehavior="aria"
          onChange={(text) => {
            if (!validate || text === '' || validate(text)) {
              setDraft(null);
              if (text === '') onClear();
              else onChange(text);
            } else setDraft(text);
          }}
          onBlur={() => setDraft(null)}
        >
          <TextField.Input placeholder={placeholder} />
        </TextField>
        {isColor && (
          <DialogTrigger isOpen={open} onOpenChange={onOpenChange}>
            <Button
              aria-label={`Pick color for ${name}`}
              variant="outline"
              unstyled={unstyled}
              className={s('swatch')}
              style={{
                backgroundColor: swatch,
                backgroundImage: swatch.includes('transparent') ? 'repeating-conic-gradient(var(--surface-3) 0 0.25rem, transparent 0 0.5rem)' : 'none',
              }}
            />
            <Popover placement="bottom end" unstyled={unstyled}>
              <Dialog aria-label={`Color picker for ${name}`} className={s('pickerDialog')} unstyled={unstyled}>
                <ColorSystem color={pickerColor.includes('var(') ? resolveColorValue(pickerColor) : pickerColor} onChange={onChange} unstyled={unstyled} />
              </Dialog>
            </Popover>
          </DialogTrigger>
        )}
        {isSet && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Clear ${name}`}
            unstyled={unstyled}
            onPress={() => {
              setDraft(null);
              onClear();
            }}
          >
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
