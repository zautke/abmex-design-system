import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { ErrorBoundary } from './ErrorBoundary';

function Faulty({ message }: { message: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error(message);
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)', justifyItems: 'start', color: 'var(--fg)' }}>
      <p style={{ margin: 0 }}>This panel renders normally until it fails.</p>
      <button type="button" onClick={() => setBroken(true)}>Make the panel fail</button>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/ErrorBoundary',
  parameters: { layout: 'fullscreen' },
  // The boundary's only prop is its children; the controls drive the content it wraps.
  args: { message: 'The preview could not be rendered.', content: 'Nothing failed, so the children render unchanged.' },
  argTypes: {
    message: { control: 'text', description: 'Message of the error the child throws; the fallback shows it' },
    content: { control: 'text', description: 'Text of the healthy child' },
  },
  render: ({ message }) => (
    <div style={{ height: '24rem' }}>
      <ErrorBoundary><Faulty key={message} message={message} /></ErrorBoundary>
    </div>
  ),
});

// The fallback appears after pressing the button, so loading the story logs no error.
// Pressing it makes React log the caught error to the console, as it does in an app.
export const Default = meta.story({});

export const HealthyChildren = meta.story({
  render: ({ content }) => <ErrorBoundary><p style={{ color: 'var(--fg)' }}>{content}</p></ErrorBoundary>,
});
