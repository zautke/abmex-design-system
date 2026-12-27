// Negative fixture for the docs-page check in tests/browser/storybook-controls.test.mjs:
// its Docs page must fail the code-block layout check. The story's snippet is
// formatted, but the story mounts a stylesheet that makes every highlighter
// token an inline-flex box (as HeroUI's `.tag` once did), so the rendered
// "Show code" block drops its newlines and indents. The rule is scoped to
// `.sbdocs`, so it applies only while this Docs page is open. Hidden from the
// sidebar (`!dev`); the built index still lists it.
import preview from '../../.storybook/preview';

function Fixture({ label }: { label: string }) {
  return (
    <>
      <style>{'.sbdocs .token { display: inline-flex; }'}</style>
      <span>{label}</span>
    </>
  );
}

const meta = preview.meta({
  title: 'Checks/Collapsed code block',
  component: Fixture,
  tags: ['!dev', 'negative-fixture-docs'],
  args: { label: 'Collapsed code block' },
});

/** A formatted snippet that its Docs page renders on one line. */
export const Default = meta.story({});
