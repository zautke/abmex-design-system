import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { Button } from '../primitives/foundation/Button';
import { useStreamingRate } from './useStreamingRate';
import type { StreamingRateUsage } from './useStreamingRate';

const words = 'Tokens arrive one by one while the reply streams, and the rate settles once the stream ends.'.split(' ');

function Harness({ usage }: { usage?: StreamingRateUsage }) {
  const [count, setCount] = useState(0);
  const [streaming, setStreaming] = useState(false);
  useEffect(() => {
    if (!streaming) return;
    if (count >= words.length) { setStreaming(false); return; }
    const timer = setTimeout(() => setCount(c => c + 1), 120);
    return () => clearTimeout(timer);
  }, [streaming, count]);
  const content = words.slice(0, count).join(' ');
  const rate = useStreamingRate({ content, streaming, usage: streaming ? undefined : usage });
  return (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)', width: '28rem', color: 'var(--fg)' }}>
      <Button options={{ size: 'sm' }} style={{ justifySelf: 'start' }} onAction={() => { setCount(0); setStreaming(true); }}>Stream a reply</Button>
      <p style={{ margin: 0, minHeight: '3rem' }}>{content}</p>
      <output style={{ fontFamily: 'var(--font-mono)' }}>
        {rate ? `${rate.value.toFixed(1)} ${rate.unit}${rate.live ? ' (live)' : ''}` : 'No reading yet'}
      </output>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Hooks/useStreamingRate',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Hooks/useStreamingRate in @abmex/ai' } },
  args: { usage: undefined as StreamingRateUsage | undefined },
  render: args => <Harness usage={args.usage} />,
});

export const Default = meta.story({});

export const SettlesOnReportedUsage = meta.story({ args: { usage: { outputTokens: 18, generationDurationNs: 1_500_000_000 } } });
