// Every ui-v2 story, loaded through the test preview, for the story-level checks
// (axe, server render, story index). Not shipped.
import type { ComponentType } from 'react';

interface CsfStory {
  Component?: unknown;
  meta?: { input?: { title?: string } };
}
type StoryModule = Record<string, CsfStory | undefined>;

export interface LoadedStory {
  /** Component or hook folder, e.g. `Button`, `usePress`. */
  folder: string;
  /** `components`, `experimental` (alpha components, GOVERNANCE.md lifecycle) or `hooks` (hook demos, ABMEX/UI-v2/Hooks/<hookName>). */
  area: string;
  title: string;
  name: string;
  Component: ComponentType<Record<string, unknown>>;
}

const modules = import.meta.glob<StoryModule>(['../../components/*/*.stories.tsx', '../../experimental/*/*.stories.tsx', '../../hooks/*/*.stories.tsx'], { eager: true });

// CSF factory story files export only stories; the title lives on each story's meta.
export const storyModules = Object.entries(modules).map(([path, module]) => ({
  folder: path.split('/').at(-2)!,
  area: path.split('/').at(-3)!,
  title: Object.values(module).find((story) => story?.meta?.input?.title)?.meta?.input?.title ?? '',
  module,
}));

export const stories: LoadedStory[] = storyModules.flatMap(({ folder, area, title, module }) =>
  Object.entries(module)
    .filter(([, value]) => typeof value?.Component === 'function')
    .map(([name, value]) => ({ folder, area, title, name, Component: (value as { Component: LoadedStory['Component'] }).Component })),
);
