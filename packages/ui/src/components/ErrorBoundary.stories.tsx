import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { ErrorBoundary } from './ErrorBoundary';

function Faulty({ message, content }: { message: string; content: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error(message);
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)', justifyItems: 'start', color: 'var(--fg)' }}>
      <p style={{ margin: 0 }}>{content}</p>
      <button type="button" onClick={() => setBroken(true)}>Make the panel fail</button>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/ErrorBoundary',
  parameters: { layout: 'fullscreen' },
  // The boundary's only prop is its children; the controls drive the content it wraps.
  argTypes: {
    message: { control: 'text', description: 'Message of the error the child throws; the fallback shows it' },
    content: { control: 'text', description: 'Text of the child while it renders normally' },
  },
  render: ({ message, content }) => (
    <div style={{ height: '24rem' }}>
      <ErrorBoundary><Faulty key={message} message={message} content={content} /></ErrorBoundary>
    </div>
  ),
});

// The fallback appears after pressing the button, so loading the story logs no error.
// Pressing it makes React log the caught error to the console, as it does in an app.
export const Default = meta.story({
  args: { message: 'The preview could not be rendered.', content: 'This panel renders normally until it fails.' },
});

// No child fails here, so the story has no error message to set.
export const HealthyChildren = meta.story({
  args: { content: 'Nothing failed, so the children render unchanged.' },
  argTypes: { message: { table: { disable: true } } },
  render: ({ content }) => <ErrorBoundary><p style={{ color: 'var(--fg)' }}>{content}</p></ErrorBoundary>,
});
