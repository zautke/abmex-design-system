// Negative fixture for the docs-page check in tests/browser/storybook-controls.test.mjs:
// its Docs page must fail because it shows code in Storybook's own highlighter
// instead of the ABMEX CodeBlock (docs code is always an `.abmex-CodeBlock`,
// see src/docs/AbmexDocsBlocks.tsx). Hidden from the sidebar (`!dev`); the
// built index still lists it.
import { SyntaxHighlighter } from 'storybook/internal/components';
import preview from '../../.storybook/preview';

function Fixture({ label }: { label: string }) {
  return <span>{label}</span>;
}

const meta = preview.meta({
  title: 'Checks/Storybook highlighter',
  component: Fixture,
  tags: ['!dev', 'negative-fixture-docs'],
  args: { label: 'Storybook highlighter' },
  parameters: {
    docs: {
      page: () => <SyntaxHighlighter language="jsx">{'<Fixture label="Storybook highlighter" />'}</SyntaxHighlighter>,
    },
  },
});

/** A story whose Docs page shows its code in Storybook's highlighter. */
export const Default = meta.story({});
