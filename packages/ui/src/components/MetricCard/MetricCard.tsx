import type { ReactElement, ReactNode } from 'react';
import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { Card } from '../Card/Card';
import { createPart, createScope, usePart } from '../../internal/part';
import type { PartOwnProps, PartProps } from '../../internal/part';

export type MetricTrendDirection = 'up' | 'down' | 'neutral';
export interface MetricCardOwnProps extends PartOwnProps {
  label?: ReactNode;
  value?: ReactNode;
  /** Change in percent; the sign is shown. */
  trend?: number;
  trendDirection?: MetricTrendDirection;
  icon?: ReactNode;
  /** Custom composition from the parts; replaces the props above. */
  children?: ReactNode;
}
export type MetricCardProps = PartProps<'div'> & Omit<MetricCardOwnProps, keyof PartOwnProps>;

const scope = createScope<{ unstyled: boolean }>('MetricCard');

const Label = createPart(scope, 'Label', { slot: 'metric-card-label', element: 'div', className: 'text-sm text-fg-muted' });
const Value = createPart(scope, 'Value', { slot: 'metric-card-value', element: 'div', className: 'text-2xl font-semibold tabular-nums text-fg-strong' });
const Icon = createPart(scope, 'Icon', { slot: 'metric-card-icon', element: 'div', className: 'shrink-0 text-fg-muted' });

const TREND: Record<MetricTrendDirection, { className: string; arrow: string }> = {
  up: { className: 'text-success', arrow: '↑ ' },
  down: { className: 'text-danger', arrow: '↓ ' },
  neutral: { className: 'text-fg-muted', arrow: '' },
};

/** Signed percentage change. Direction is carried by arrow and sign as well as colour. */
const Trend = (({ value, direction = 'neutral', children, ...input }: PropBag & { value?: number; direction?: MetricTrendDirection; children?: ReactNode }) => {
  const ctx = scope.useScope('Trend');
  const root = usePart({ ...input, 'data-direction': direction }, { slot: 'metric-card-trend', element: 'div', className: `text-xs tabular-nums ${TREND[direction].className}` }, ctx.unstyled);
  const text = children ?? (value === undefined ? null : <><span aria-hidden>{TREND[direction].arrow}</span>{value > 0 ? '+' : ''}{value}%</>);
  return root.render({ ...root.props, children: text });
}) as unknown as PrimitiveComponent<'div', PartOwnProps & { value?: number; direction?: MetricTrendDirection }, PrimitiveState>;

const CardRoot = Card as unknown as (props: PropBag) => ReactElement;

/** One headline number on a Card; `as`, `unstyled` and `slotProps` reach the Card. Parts: Label, Value, Trend, Icon. */
const Root = (({ label, value, trend, trendDirection, icon, children, ...input }: PropBag & MetricCardOwnProps) => {
  const unstyled = Boolean(input.unstyled);
  const content = children ?? (
    <div data-slot="metric-card-body" className={unstyled ? undefined : 'flex items-start justify-between gap-4'}>
      <div className={unstyled ? undefined : 'flex min-w-0 flex-1 flex-col gap-1'}>
        {label !== undefined ? <Label>{label}</Label> : null}
        {value !== undefined ? <Value>{value}</Value> : null}
        {trend !== undefined ? <Trend value={trend} direction={trendDirection} /> : null}
      </div>
      {icon ? <Icon aria-hidden>{icon}</Icon> : null}
    </div>
  );
  return <scope.Context value={{ unstyled }}><CardRoot data-slot="metric-card" {...input}>{content}</CardRoot></scope.Context>;
}) as unknown as PrimitiveComponent<'div', MetricCardOwnProps, PrimitiveState>;

export const MetricCard = Object.assign(Root, { Label, Value, Trend, Icon });
