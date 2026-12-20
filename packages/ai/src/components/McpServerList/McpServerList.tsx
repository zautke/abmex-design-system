// McpServerList: a read-only status readout for a set of servers. Renders a plain array of view models
// and nothing else: no polling, no client. Whatever produces `McpServerView[]` is the consumer's business.
import type { HTMLAttributes, Ref } from 'react';
import { McpServerRow, type McpServerView } from '../McpServerRow';
import { cn } from '../cn';

export interface McpServerListProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  servers: ReadonlyArray<McpServerView>;
  /** Shown when `servers` is empty. @default 'No servers connected yet.' */
  emptyMessage?: string;
  /**
   * Classes added after the identity class `abmex-McpServerList` and the default classes.
   * @default 'abmex-McpServerList'
   */
  className?: string;
  ref?: Ref<HTMLElement>;
}

export function McpServerList({ servers, emptyMessage = 'No servers connected yet.', className, ref, ...props }: McpServerListProps) {
  if (servers.length === 0) {
    return (
      <p ref={ref as Ref<HTMLParagraphElement>} data-slot="mcp-server-list" {...props} className={cn('abmex-McpServerList text-xs text-fg-muted', className)}>
        {emptyMessage}
      </p>
    );
  }
  return (
    <ul
      ref={ref as Ref<HTMLUListElement>}
      data-slot="mcp-server-list"
      {...props}
      className={cn('abmex-McpServerList divide-y divide-border rounded border border-border', className)}
    >
      {servers.map((server) => (
        <McpServerRow key={server.id} server={server} />
      ))}
    </ul>
  );
}
