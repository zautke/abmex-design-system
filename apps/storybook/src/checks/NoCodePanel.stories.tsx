// Negative fixture for tests/browser/storybook-controls.test.mjs: a story with
// the Code panel turned off must fail the code-snippet check. Hidden from the
// sidebar and docs (`!dev`, `!autodocs`); the built index still lists it.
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
