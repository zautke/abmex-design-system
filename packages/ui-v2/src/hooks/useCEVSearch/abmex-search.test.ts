// The seam between the two packages, checked by the compiler: ui-v2 declares the client's shape
// structurally and does not depend on @abmex/search, so this file proves that the real types fit.
// It fails to compile (pnpm typecheck) if either side drifts.
import { describe, expect, it } from 'vitest';
import { formatScore, type SearchClient, type SearchHit } from '../../../../search/src';
import type { CEVSearchProps } from '../../components/CEVSearch';
import type { CEVSearchClient } from '.';

interface Meta { conversation: string }
type Hit = SearchHit<Meta>;

// An @abmex/search client is a CEVSearch client whose hits keep their own type.
const asClient = (client: SearchClient<Record<string, unknown>, Meta>): CEVSearchClient<Record<string, unknown>, Hit> => client;
// So the application's callbacks take the hit as @abmex/search types it, and formatScore fits as it is.
const props = (client: SearchClient<Record<string, unknown>, Meta>): CEVSearchProps<Record<string, unknown>, Hit> => ({
  client,
  formatScore,
  onAction: (hit: Hit) => void hit.meta?.conversation,
});

describe('@abmex/search fits the client shape ui-v2 declares', () => {
  it('compiles', () => {
    expect([asClient, props].every((check) => typeof check === 'function')).toBe(true);
  });
});
