import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TextArea } from '@abmex/ui-v2/TextArea';
import { useInputBarController } from './useInputBarController';

// Persistence is injected and kept in memory: the story never writes storage.
function Harness({ shiftEnterToSend, historyEnabled, onSend }: { shiftEnterToSend: boolean; historyEnabled: boolean; onSend: (text: string) => void }) {
  const [sent, setSent] = useState<string[]>([]);
  const bar = useInputBarController({
    onSend: (text) => { setSent((s) => [...s, text]); onSend(text); },
    shiftEnterToSend,
    historyEnabled,
    promptHistoryStorageKey: 'storybook.example.history',
    onStoragePersist: async (_key, serialized) => serialized,
  });
  return (
    <div className="grid w-[28rem] gap-2 text-fg">
      <TextArea
        aria-label="Prompt"
        value={bar.inputValue}
        placeholder={bar.placeholder}
        onChange={(e) => { bar.setInputValue(e.target.value); bar.notifyManualEdit(); }}
        onKeyDown={(e) => {
          const sends = bar.shiftEnterToSend ? e.shiftKey : !e.shiftKey;
          if (e.key === 'Enter' && sends) { e.preventDefault(); bar.submit(); }
          if (e.key === 'ArrowUp' && !bar.inputValue) { e.preventDefault(); bar.navigateHistoryUp(); }
          if (e.key === 'ArrowDown' && bar.navigationIndex !== null) { e.preventDefault(); bar.navigateHistoryDown(); }
          if (e.key === 'Escape') bar.cancelHistoryNavigation();
        }}
        rows={3}
      />
      <div className="grid gap-1 font-mono">
        <div>history: {JSON.stringify(bar.promptHistory)}</div>
        <div>navigationIndex: {String(bar.navigationIndex)}</div>
        <div>historyNotSaved: {String(bar.historyNotSaved)}</div>
        <div>sent: {sent.length}</div>
      </div>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/AI/Hooks/useInputBarController',
  args: { shiftEnterToSend: false, historyEnabled: true, onSend: fn() },
  render: (args) => <Harness shiftEnterToSend={args.shiftEnterToSend} historyEnabled={args.historyEnabled} onSend={args.onSend} />,
});

export const Default = meta.story({});

export const ShiftEnterSends = meta.story({ args: { shiftEnterToSend: true } });

export const HistoryPaused = meta.story({ args: { historyEnabled: false } });
