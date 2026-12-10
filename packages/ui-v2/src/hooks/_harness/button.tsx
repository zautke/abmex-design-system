// React Aria's hooks examples for Button, ToggleButton and ToggleButtonGroup,
// styled with ABMEX tokens (story support, not exported).
import { createContext, useContext, useRef, type ReactNode, type RefObject } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { useButton, type AriaButtonProps } from 'react-aria/useButton';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useHover } from 'react-aria/useHover';
import { useToggleButton, type AriaToggleButtonProps } from 'react-aria/useToggleButton';
import {
  useToggleButtonGroup,
  useToggleButtonGroupItem,
  type AriaToggleButtonGroupItemProps,
  type AriaToggleButtonGroupProps,
} from 'react-aria/useToggleButtonGroup';
import { useToggleState } from 'react-stately/useToggleState';
import { useToggleGroupState, type ToggleGroupState } from 'react-stately/useToggleGroupState';
import { look, useMark } from './shared';

const selected = 'data-selected:bg-primary data-selected:text-primary-fg data-selected:border-primary';

export interface ButtonProps extends AriaButtonProps {
  /** Set when another hook needs the button element (a select or combo box trigger). */
  buttonRef?: RefObject<HTMLButtonElement | null>;
}

export function Button({ buttonRef, ...props }: ButtonProps) {
  const ownRef = useRef<HTMLButtonElement>(null);
  const ref = buttonRef ?? ownRef;
  const { buttonProps, isPressed } = useButton(props, ref);
  const { hoverProps, isHovered } = useHover(props);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      {...useMark('useButton')}
      ref={ref}
      className={`${look.button} ${look.mark}`}
      data-pressed={isPressed || undefined}
      data-hovered={isHovered || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={props.isDisabled || undefined}>
      {props.children}
    </button>
  );
}

export function ToggleButton(props: AriaToggleButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const state = useToggleState(props);
  const { buttonProps, isPressed } = useToggleButton(props, state, ref);
  const { hoverProps, isHovered } = useHover(props);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      {...useMark('useToggleButton')}
      ref={ref}
      className={`${look.button} ${selected} ${look.mark}`}
      data-selected={state.isSelected || undefined}
      data-pressed={isPressed || undefined}
      data-hovered={isHovered || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={props.isDisabled || undefined}>
      {props.children}
    </button>
  );
}

const ToggleGroupContext = createContext<ToggleGroupState | null>(null);

export interface ToggleButtonGroupProps extends AriaToggleButtonGroupProps {
  children?: ReactNode;
}

export function ToggleButtonGroup(props: ToggleButtonGroupProps) {
  const state = useToggleGroupState(props);
  const ref = useRef<HTMLDivElement>(null);
  const { groupProps } = useToggleButtonGroup(props, state, ref);
  return (
    <div
      {...groupProps}
      {...useMark('useToggleButtonGroup')}
      ref={ref}
      className={`flex gap-1 rounded-base data-[orientation=vertical]:flex-col ${look.mark}`}
      data-orientation={props.orientation ?? 'horizontal'}>
      {/* The group state reaches the items through context. */}
      <ToggleGroupContext.Provider value={state}>{props.children}</ToggleGroupContext.Provider>
    </div>
  );
}

export function ToggleButtonGroupItem(props: AriaToggleButtonGroupItemProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const state = useContext(ToggleGroupContext)!;
  const { buttonProps, isSelected, isPressed, isDisabled } = useToggleButtonGroupItem(props, state, ref);
  const { hoverProps, isHovered } = useHover(props);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <button
      {...mergeProps(buttonProps, hoverProps, focusProps)}
      {...useMark('useToggleButtonGroupItem')}
      ref={ref}
      className={`${look.button} ${selected} ${look.mark}`}
      data-selected={isSelected || undefined}
      data-pressed={isPressed || undefined}
      data-hovered={isHovered || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}>
      {props.children}
    </button>
  );
}

/** The ToggleButtonGroup example: three items, single or multiple selection. */
export function ToggleButtonGroupExample(props: ToggleButtonGroupProps) {
  return (
    <ToggleButtonGroup aria-label="Text alignment" defaultSelectedKeys={['left']} {...props}>
      <ToggleButtonGroupItem id="left">Left</ToggleButtonGroupItem>
      <ToggleButtonGroupItem id="center">Center</ToggleButtonGroupItem>
      <ToggleButtonGroupItem id="right">Right</ToggleButtonGroupItem>
    </ToggleButtonGroup>
  );
}
