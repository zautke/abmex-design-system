import preview from '../../.storybook/preview';
import { Pane, paneArgTypes } from './Pane';
import type { PaneFamily, PaneMode } from './Pane';
import { Specimen } from './Specimen';

// Each pane is its own data-mode scope and re-resolves every role token,
// whatever the toolbar says. Panes choose their family, so the toolbar family
// is pinned to Phosphor (see Pane).
const meta = preview.meta({ title: 'ABMEX/Theme/Modes', parameters: { layout: 'fullscreen' }, globals: { family: 'phosphor' } });

interface SideArgs { leftMode: PaneMode; leftFamily: PaneFamily; rightMode: PaneMode; rightFamily: PaneFamily }

export const SideBySide = meta.story({
  args: { leftMode: 'dark', leftFamily: 'phosphor', rightMode: 'light', rightFamily: 'phosphor' } satisfies SideArgs,
  argTypes: { ...paneArgTypes('left'), ...paneArgTypes('right') },
  render: ({ leftMode, leftFamily, rightMode, rightFamily }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'calc(var(--spacing) * 4)', padding: 'calc(var(--spacing) * 6)' }}>
      <Pane mode={leftMode} family={leftFamily}><Specimen title={`data-mode="${leftMode}"`} /></Pane>
      <Pane mode={rightMode} family={rightFamily}><Specimen title={`data-mode="${rightMode}"`} /></Pane>
    </div>
  ),
});

interface NestedArgs { outerMode: PaneMode; outerFamily: PaneFamily; innerMode: PaneMode; innerFamily: PaneFamily }

// Phosphor has no family selector of its own, so a Phosphor scope cannot be
// nested inside another family: that family's role tokens match every descendant scope.
// With such an outer pane the inner family control is hidden and the inner pane
// takes the outer family, with a note saying why.
export const NestedFlip = meta.story({
  args: { outerMode: 'dark', outerFamily: 'phosphor', innerMode: 'light', innerFamily: 'phosphor' } satisfies NestedArgs,
  argTypes: {
    ...paneArgTypes('outer'),
    ...paneArgTypes('inner'),
    innerFamily: { ...paneArgTypes('inner').innerFamily, if: { arg: 'outerFamily', eq: 'phosphor' } },
  },
  render: ({ outerMode, outerFamily, innerMode, innerFamily }) => {
    const inner: PaneFamily = outerFamily === 'phosphor' ? innerFamily : outerFamily;
    return (
      <div style={{ padding: 'calc(var(--spacing) * 6)' }}>
        <Pane mode={outerMode} family={outerFamily} style={{ padding: 'calc(var(--spacing) * 4)', background: 'var(--bg)' }}>
          <Specimen title={`Outer scope (${outerMode}, ${outerFamily})`} />
          <Pane mode={innerMode} family={inner} style={{ marginBlockStart: 'calc(var(--spacing) * 4)' }}>
            <Specimen title={`Inner scope (${innerMode}, ${inner}) nested inside the outer one`} />
          </Pane>
          {outerFamily !== 'phosphor' && (
            <p role="note" style={{ margin: 'calc(var(--spacing) * 4) 0 0', color: 'var(--fg-muted)' }}>
              The inner pane is {outerFamily} too: Phosphor has no family selector of its own, so it cannot be nested inside another family.
            </p>
          )}
        </Pane>
      </div>
    );
  },
});
