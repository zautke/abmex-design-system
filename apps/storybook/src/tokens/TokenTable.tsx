import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';

// Mode and family live on <html>; re-read computed values whenever they change.
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-theme'] });
  return () => observer.disconnect();
}
const snapshot = () => `${document.documentElement.getAttribute('data-mode')}|${document.documentElement.getAttribute('data-theme')}`;
export function useThemeKey() {
  return useSyncExternalStore(subscribe, snapshot, () => '');
}

/** Shows the computed value of a custom property at this point in the tree. */
export function ComputedValue({ name }: { name: string }) {
  const ref = useRef<HTMLElement>(null);
  const key = useThemeKey();
  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = getComputedStyle(ref.current).getPropertyValue(name).trim() || 'not set';
  }, [name, key]);
  return <code ref={ref} style={{ fontFamily: 'var(--font-mono)', color: 'var(--fg-muted)' }} />;
}

export interface TokenRow {
  name: string;
  /** The custom property, with its leading dashes. */
  cssVar: string;
  specimen: ReactNode;
  usage?: string;
  /** Source value when the token has no custom property of its own. */
  value?: string;
}

const cell: CSSProperties = { padding: 'calc(var(--spacing) * 2) calc(var(--spacing) * 3)', borderBlockEnd: 'var(--border-width) solid var(--border)', verticalAlign: 'middle', textAlign: 'start' };

/** Name, specimen, computed value and usage for a list of tokens. */
export function TokenTable({ rows, caption }: { rows: TokenRow[]; caption: string }) {
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%', color: 'var(--fg)' }}>
      <caption style={{ textAlign: 'start', paddingBlockEnd: 'calc(var(--spacing) * 3)', color: 'var(--fg-strong)', fontWeight: 600 }}>{caption}</caption>
      <thead>
        <tr style={{ color: 'var(--fg-muted)' }}>
          <th style={cell}>Token</th><th style={cell}>Specimen</th><th style={cell}>Computed value</th><th style={cell}>Use</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.name}>
            <td style={cell}><code style={{ fontFamily: 'var(--font-mono)', color: 'var(--fg-strong)' }}>{row.cssVar}</code></td>
            <td style={cell}>{row.specimen}</td>
            <td style={cell}>{row.value ?? <ComputedValue name={row.cssVar} />}</td>
            <td style={{ ...cell, color: 'var(--fg-muted)', maxWidth: '28rem' }}>{row.usage}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const page: CSSProperties = { padding: 'calc(var(--spacing) * 6)', display: 'grid', gap: 'calc(var(--spacing) * 8)' };
