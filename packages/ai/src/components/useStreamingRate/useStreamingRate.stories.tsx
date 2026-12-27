import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { Button } from '@abmex/ui-v2/Button';
import { useStreamingRate, type StreamingRateUsage } from './useStreamingRate';

const words = 'Tokens arrive one by one while the reply streams, and the rate settles once the stream ends.'.split(' ');

function Harness({ usage }: { usage?: StreamingRateUsage }) {
  const [count, setCount] = useState(0);
  const [streaming, setStreaming] = useState(false);
  useEffect(() => {
    if (!streaming) return;
    if (count >= words.length) { setStreaming(false); return; }
    const timer = setTimeout(() => setCount((c) => c + 1), 120);
    return () => clearTimeout(timer);
  }, [streaming, count]);
  const content = words.slice(0, count).join(' ');
  const rate = useStreamingRate({ content, streaming, ...(!streaming && usage ? { usage } : {}) });
  return (
    <div className="grid w-[28rem] gap-2 text-fg">
      <Button size="sm" className="justify-self-start" onPress={() => { setCount(0); setStreaming(true); }}>Stream a reply</Button>
      <p className="m-0 min-h-12">{content}</p>
      <output className="font-mono">
        {rate ? `${rate.value.toFixed(1)} ${rate.unit}${rate.live ? ' (live)' : ''}` : 'No reading yet'}
      </output>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/AI/Hooks/useStreamingRate',
  args: { usage: undefined as StreamingRateUsage | undefined },
  render: (args) => <Harness {...(args.usage ? { usage: args.usage } : {})} />,
});

export const Default = meta.story({});

export const SettlesOnReportedUsage = meta.story({ args: { usage: { outputTokens: 18, generationDurationNs: 1_500_000_000 } } });
