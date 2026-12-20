// Named errors (CF-15). The `code` is stable and doubles as the docs lookup key.
// Thrown in development and production alike.
export const ORPHAN_PART = 'ABMEX_ORPHAN_PART' as const;

export class OrphanPartError extends Error {
  readonly code = ORPHAN_PART;
  constructor(readonly component: string, readonly part: string) {
    super(`${component}.${part} must be rendered inside <${component}> (${ORPHAN_PART})`);
    this.name = 'OrphanPartError';
  }
}
