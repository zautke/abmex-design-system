// Negative fixtures for tests/browser/storybook-controls.test.mjs: each story
// must fail the code-snippet check (Code panel off; snippet too long; snippet
// not formatted). Hidden from the sidebar and docs (`!dev`, `!autodocs`); the
// built index still lists them.
import preview from '../../.storybook/preview';

function Fixture({ label }: { label: string }) {
  return <span>{label}</span>;
}

const meta = preview.meta({
  title: 'Checks/Negative fixtures',
  component: Fixture,
  tags: ['!dev', '!autodocs', 'negative-fixture'],
  args: { label: 'No code panel' },
  parameters: { docs: { codePanel: false } },
});

/** Has controls, but its Code panel is disabled. */
export const CodePanelDisabled = meta.story({});

/** Has a Code panel, but its snippet runs past 120 lines with no `longSnippet` reason. */
export const LongSnippetWithoutReason = meta.story({
  parameters: {
    docs: {
      codePanel: true,
      source: { code: Array.from({ length: 130 }, (_, i) => `<Fixture label="row ${i + 1}" />`).join('\n') },
    },
  },
});

/**
 * Has a Code panel, but its snippet is the collapsed one-liner a broken
 * highlighter showed (attributes run together, one line far past the width).
 */
export const UnformattedSnippet = meta.story({
  parameters: {
    docs: {
      codePanel: true,
      source: {
        code: `<Fixturearia-label="People"className="max-w-64 border border-border rounded-base"items={[{id:'ada',name:'Ada Lovelace'},{id:'grace',name:'Grace Hopper'}]}onAction={()=>{}}label="row"/>`,
      },
    },
  },
});
