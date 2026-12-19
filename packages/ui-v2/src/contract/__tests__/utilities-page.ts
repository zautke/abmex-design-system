// The docs page ABMEX/UI-v2/Contexts and utilities (apps/storybook/src/docs) is where an export
// with nothing to render is visible in Storybook: every React Aria context (the page lists them
// from the package at run time), and the utilities, classes and providers named at the head of
// an item of its Utilities list. Read by parts-coverage.test.ts and manifests.test.ts. Not shipped.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PAGE = resolve(process.cwd(), 'apps/storybook/src/docs/ContextsAndUtilities.mdx');

/** The names at the head of each item of a page's Utilities list (the prose may mention others). */
export const utilitiesListed = (page: string): string[] =>
  (page.split('\n## Utilities\n')[1] ?? '').split('\n').filter((line) => line.startsWith('- `')).flatMap((line) => [...line.slice(0, line.indexOf(': ')).matchAll(/`(\w+)`/g)].map((match) => match[1]!));

/** The utilities the page lists. */
export const documentedUtilities = utilitiesListed(readFileSync(PAGE, 'utf8'));

/** Whether the page shows an export: a context, or a listed utility. */
export const onUtilitiesPage = (name: string): boolean => name.endsWith('Context') || documentedUtilities.includes(name);
