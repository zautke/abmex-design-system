import { definePreview, type Decorator } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonThemes, { withThemeByDataAttribute } from '@storybook/addon-themes';
import { emitTransformCode, useEffect } from 'storybook/preview-api';
import * as RAC from 'react-aria-components';
import * as Stately from 'react-stately';

import './preview.css';
import '../src/storybook.css';
import '@abmex/themes/cev/cev.tokens.css';
import '@abmex/themes/claude/claude.tokens.css';
import '../src/abmex-skin.css';
import { docsComponents } from '../src/docs/AbmexDocsBlocks';
import { formatSnippet } from '../src/docs/formatSnippet';

// The Code panel names a component by its displayName or function name. React
// Aria's and React Stately's published builds name their functions like
// `$f2ff…$export$2e1e…`, so a snippet would read <$f2ff…> for DialogTrigger.
// Give every export its public name, in Storybook only (the packages are
// unchanged); ABMEX re-exports are the same objects, so they read right too.
for (const [name, value] of [...Object.entries(RAC), ...Object.entries(Stately)]) {
  const component = value as { displayName?: string; $$typeof?: symbol } | undefined;
  const isComponent = typeof value === 'function' || (typeof component === 'object' && component !== null && typeof component.$$typeof === 'symbol');
  if (/^[A-Z]/.test(name) && isComponent && !component!.displayName) component!.displayName = name;
}

// `docs.components` is read at runtime (addon-docs 11.0.3 DocsRenderer merges it
// into the MDX components) but is missing from its parameter type; a spread
// passes it without the excess-property error.
const docsOverrides = { components: docsComponents };

// Family is the second theme axis: no data-theme means Phosphor, `cev` and `claude` select theirs.
// It is written on <html>, the same element the mode toolbar writes data-mode on,
// so portalled overlays (popovers, dialogs, toasts) are themed too.
const withFamily: Decorator = (Story, context) => {
  const root = document.documentElement;
  if (context.globals.family === 'phosphor') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', context.globals.family as string);
  return <Story />;
};

// `docs.source.transform` runs only on a snippet the preview emits, and the React
// renderer emits one only for live JSX (a story whose render takes args). A story
// shown as its own source (a render function without args, `type: 'code'`) emits
// nothing, so the Code panel fell back to `originalSource` exactly as written,
// long lines included. Emit that source through the transform, so the Code panel
// shows it formatted. A story with an explicit `source.code` is left alone: the
// panel always shows that string (hook stories get theirs formatted at build
// time, see `harnessSource` in main.ts).
const withFormattedSource: Decorator = (Story, context) => {
  const source = context.parameters.docs?.source as { code?: string; type?: string; originalSource?: string } | undefined;
  const isStatic = source?.type !== 'dynamic' && !source?.code && (source?.type === 'code' || !context.parameters.__isArgsStory);
  const code = isStatic ? source?.originalSource : undefined;
  useEffect(() => {
    if (code) void emitTransformCode(code, context);
  }, [code, context.id]);
  return <Story />;
};

export default definePreview({
  addons: [addonDocs(), addonThemes(), addonA11y()],
  // Every story file gets a Docs page; its props table and controls come from
  // react-docgen-typescript (see main.ts).
  tags: ['autodocs'],
  globalTypes: {
    family: {
      description: 'Theme family',
      toolbar: {
        title: 'Family',
        icon: 'component',
        items: [
          { value: 'phosphor', title: 'Phosphor' },
          { value: 'cev', title: 'CEV' },
          { value: 'claude', title: 'Claude' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { family: 'phosphor' },
  decorators: [
    withFormattedSource,
    withFamily,
    withThemeByDataAttribute({
      themes: { dark: 'dark', light: 'light' },
      defaultTheme: 'dark',
      attributeName: 'data-mode',
    }),
  ],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i } },
    // Code panel snippets over 120 lines fail test:storybook unless the story
    // names why (`parameters.longSnippet`). Vendored kit stories cannot carry a
    // parameter, so their reasons are listed here by story id.
    longSnippets: {
      'react-aria-components-gridlist--example':
        "React Aria's own GridList example, vendored unedited: its full JSX (items, drag and drop, selection) is the snippet.",
    },
    docs: {
      // Owner order 2026-12-08: every story shows its code. The Code panel sits
      // under every story; Docs pages keep "Show code". `auto` gives live JSX
      // for a story whose render takes args, otherwise the story's static source.
      codePanel: true,
      // Docs pages show code in the ABMEX CodeBlock, not Storybook's highlighter:
      // story canvases, Source blocks, MDX fences and Markdown fences (see AbmexDocsBlocks).
      ...docsOverrides,
      source: {
        type: 'auto',
        transform: formatSnippet,
      },
    },
  },
});
