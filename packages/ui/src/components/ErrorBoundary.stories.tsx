import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { ErrorBoundary } from './ErrorBoundary';

function Faulty() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error('The preview could not be rendered.');
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)', justifyItems: 'start', color: 'var(--fg)' }}>
      <p style={{ margin: 0 }}>This panel renders normally until it fails.</p>
      <button type="button" onClick={() => setBroken(true)}>Make the panel fail</button>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/ErrorBoundary',
  component: ErrorBoundary,
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ height: '24rem' }}>
      <ErrorBoundary><Faulty /></ErrorBoundary>
    </div>
  ),
});

// The fallback appears after pressing the button, so loading the story logs no error.
// Pressing it makes React log the caught error to the console, as it does in an app.
export const Default = meta.story({});

export const HealthyChildren = meta.story({
  render: () => <ErrorBoundary><p style={{ color: 'var(--fg)' }}>Nothing failed, so the children render unchanged.</p></ErrorBoundary>,
});
