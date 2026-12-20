// ThemeToggle: a compound with no RAC counterpart of its own: the ABMEX
// ToggleButtonGroup with one ABMEX ToggleButton per mode (light, dark, system).
// It is controlled: it writes nothing to the document or to storage
// (principle 7); the consumer passes the preference and applies the change with
// the @abmex/themes controller.
import type { ReactNode } from 'react';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ToggleButtonGroup, type ToggleButtonGroupProps } from '../ToggleButtonGroup/ToggleButtonGroup';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ThemeToggleOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ThemeToggle?: ThemeToggleOwnProps }
}

export interface ThemeToggleProps extends Omit<ToggleButtonGroupProps, 'selectionMode' | 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectionChange' | 'children'> {
  /**
   * Classes added after the identity class `abmex-ThemeToggle` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ThemeToggle'
   */
  className?: ToggleButtonGroupProps['className'];
  value?: ThemePreference;
  defaultValue?: ThemePreference;
  onChange?: (value: ThemePreference) => void;
  /** Visible text per mode. @default { light: 'Light', dark: 'Dark', system: 'System' } */
  labels?: Partial<Record<ThemePreference, ReactNode>>;
  /** Which modes to offer. @default ['light', 'dark', 'system'] */
  modes?: ThemePreference[];
}

const DEFAULT_LABELS: Record<ThemePreference, ReactNode> = { light: 'Light', dark: 'Dark', system: 'System' };

export function ThemeToggle(input: ThemeToggleProps) {
  const { value, defaultValue, onChange, labels, modes = ['light', 'dark', 'system'], className, unstyled, ...props } = useDefaults('ThemeToggle', input);
  return (
    <ToggleButtonGroup
      data-slot="theme-toggle"
      aria-label="Color mode"
      {...props}
      unstyled={unstyled}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={value ? [value] : undefined}
      defaultSelectedKeys={defaultValue ? [defaultValue] : undefined}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next) onChange?.(next as ThemePreference);
      }}
      className={(state) => cn('abmex-ThemeToggle', typeof className === 'function' ? className(state) : className)}
    >
      {modes.map((mode) => (
        <ToggleButton key={mode} id={mode} size="sm" unstyled={unstyled}>{labels?.[mode] ?? DEFAULT_LABELS[mode]}</ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
