// McpServerRow: one read-only line of an MCP server status readout, a list item. The consumer maps its
// own server status onto the view model; this row polls nothing and holds no client.
import type { HTMLAttributes, Ref } from 'react';
import { StatusDot } from '@abmex/ui-v2/StatusDot';
import { cn } from '../cn';

/** Presentational status vocabulary. Anything the consumer does not recognise maps to 'idle'. */
export type McpServerViewStatus = 'idle' | 'connecting' | 'ready' | 'reloading' | 'error';

export interface McpServerView {
  id: string;
  name: string;
  status: McpServerViewStatus;
  toolCount?: number;
  error?: string;
}

const TONE = { ready: 'success', connecting: 'warning', reloading: 'warning', error: 'danger', idle: 'neutral' } as const;

export interface McpServerRowProps extends Omit<HTMLAttributes<HTMLLIElement>, 'children'> {
  server: McpServerView;
  /**
   * Classes added after the identity class `abmex-McpServerRow` and the default classes.
   * @default 'abmex-McpServerRow'
   */
  className?: string;
  ref?: Ref<HTMLLIElement>;
}

export function McpServerRow({ server, className, ...props }: McpServerRowProps) {
  const settling = server.status === 'connecting' || server.status === 'reloading';
  return (
    <li
      data-slot="mcp-server-row"
      data-status={server.status}
      {...props}
      className={cn('abmex-McpServerRow flex items-center justify-between gap-2 px-2 py-1.5', className)}
    >
      <div className="flex min-w-0 items-center gap-2">
        <StatusDot tone={TONE[server.status]} pulse={settling} label={`${server.name}: ${server.status}`} />
        <span className="truncate font-mono text-2xs text-fg">{server.name}</span>
        <span className="shrink-0 text-xs tracking-wide text-fg-muted uppercase">{server.status}</span>
      </div>
      {server.toolCount !== undefined || server.error ? (
        <div className="flex shrink-0 items-center gap-2 text-xs text-fg-muted">
          {server.toolCount !== undefined ? (
            <span>{server.toolCount} tool{server.toolCount === 1 ? '' : 's'}</span>
          ) : null}
          {server.error ? (
            <span className="max-w-40 truncate text-danger" title={server.error}>{server.error}</span>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
