// ErrorBoundary: an atom with no RAC counterpart. React error boundaries must
// be class components; this one extends React's Component, not a system
// component (CCC-4). It renders its children, or, after a render error, the
// `fallback` (a node or a function of the error and a reset), defaulting to a
// role="alert" message with the ABMEX identity.
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { tv } from 'tailwind-variants';
import { mergeClassName } from '../../contract/contract';

/** ErrorBoundary's default fallback look as a recipe (OD-1). */
export const errorBoundaryVariants = tv({ base: 'rounded-base border border-danger p-3 text-sm text-fg' });

export interface ErrorBoundaryProps {
  children?: ReactNode;
  /** Shown after an error; a function receives the error and a reset. */
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
  /** Called once per caught error (report it to your logging here). */
  onError?: (error: Error, info: ErrorInfo) => void;
  /**
   * Classes added after the identity class `abmex-ErrorBoundary` and the ABMEX default
   * classes (dropped by `unstyled`), on the default fallback's element.
   * @default 'abmex-ErrorBoundary'
   */
  className?: string;
  unstyled?: boolean;
}

interface State { error: Error | null }

export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const { fallback, className, unstyled } = this.props;
    if (typeof fallback === 'function') return fallback(error, this.reset);
    if (fallback !== undefined) return fallback;
    return (
      <div role="alert" data-slot="error-boundary" className={mergeClassName(className, unstyled, 'abmex-ErrorBoundary', errorBoundaryVariants())}>
        Something went wrong.
      </div>
    );
  }
}
