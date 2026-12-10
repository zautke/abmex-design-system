// React Aria's TokenField pattern built from its hooks, styled with ABMEX tokens
// (story support, not exported): a contenteditable field of text and inline,
// atomic tokens.
import { memo, useRef, useState, type ReactNode } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useToken, useTokenField, type AriaTokenFieldProps } from 'react-aria/useTokenField';
import { TokenFieldValue, useTokenFieldState } from 'react-stately/useTokenFieldState';
import { look, useMark } from './shared';

export interface TokenFieldProps extends Omit<AriaTokenFieldProps, 'value' | 'defaultValue'> {
  label?: ReactNode;
  description?: ReactNode;
}

// Keeps React from re-rendering the text while an input method is composing.
const CompositionBlocker = memo(({ children }: { isComposing: boolean; children: ReactNode }) => <>{children}</>, (prev, next) => next.isComposing || prev.children === next.children);

export function TokenField({ label, description, ...props }: TokenFieldProps) {
  const [initial] = useState(
    () => new TokenFieldValue([
      { type: 'text', text: 'Ping ' },
      { type: 'token', text: '@devon' },
      { type: 'text', text: ' about the ' },
      { type: 'token', text: '#release' },
      { type: 'text', text: ' notes.' },
    ]),
  );
  const state = useTokenFieldState({ ...props, defaultValue: initial });
  const ref = useRef<HTMLDivElement>(null);
  const { tokenFieldProps, labelProps, descriptionProps } = useTokenField({ ...props, label } as AriaTokenFieldProps, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing({ isTextInput: true });
  return (
    <div className="flex w-80 flex-col gap-1">
      <span {...labelProps} className={look.label}>{label}</span>
      <div
        {...mergeProps(tokenFieldProps, focusProps)}
        {...useMark('useTokenField')}
        ref={ref}
        className={`min-h-8 rounded-field border border-border bg-surface px-2 py-1 text-sm leading-6 text-fg outline-none data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width) ${look.mark}`}
        data-focus-visible={isFocusVisible || undefined}>
        <CompositionBlocker isComposing={state.isComposing}>
          {state.value.segments.map((segment, i) =>
            segment.type === 'token' ? (
              // Zero-width spaces around a token place the caret correctly beside it.
              <span key={i} data-react-aria-token="">{'​'}<Token>{segment.text}</Token>{'​'}</span>
            ) : (
              segment.text
            ),
          )}
        </CompositionBlocker>
      </div>
      {description && <span {...descriptionProps} className={look.description}>{description}</span>}
    </div>
  );
}

export function Token({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { tokenProps, isSelected } = useToken({}, {}, ref);
  return (
    <span
      {...tokenProps}
      {...useMark('useToken')}
      ref={ref}
      className={`mx-0.5 cursor-default whitespace-nowrap rounded-full bg-primary-soft px-2 text-primary-soft-fg selection:bg-transparent data-selected:bg-primary data-selected:text-primary-fg ${look.mark}`}
      data-selected={isSelected || undefined}>
      {children}
    </span>
  );
}
