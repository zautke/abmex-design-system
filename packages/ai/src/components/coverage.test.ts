// Every ABMEX/AI story is served by @abmex/ai, and every AI-domain name is exported from it.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as components from './index';

const root = resolve(__dirname, '../../../..');
const AI_NAMES = [
  'ChatBubble', 'ChatColumnLayoutContainer', 'ChatEmptyState', 'ChatMainLayoutContainer', 'MessageList',
  'MessageViewToggle', 'ModelBadgeRow', 'StreamingCursor', 'ToolResult', 'TransportLogPanel',
  'AttachmentStrip', 'InputBarKeyboardHandler', 'PromptComposer', 'SendButton', 'StopButton',
  'ConversationEmptyState', 'ConversationListItem', 'ConversationsDrawer', 'ConversationSearchField',
  'McpServerList', 'McpServerRow', 'ProviderSettingsPanel', 'ToolsPanel',
  'ConnectionIndicator', 'ContextWindowTracker', 'ModelPicker', 'StreamingRate', 'TokenCounter',
  'AdapterProvider', 'useChatPaneController', 'useInputBarController', 'useStreamingRate',
];

// Exports shown inside another name's story, with the name whose story shows them.
const SHOWN_IN: Record<string, string> = {
  CornerRemoveButton: 'AttachmentStrip',
  useRuntimeAdapters: 'AdapterProvider',
  useRuntimeAdaptersOptional: 'AdapterProvider',
};

function storyTitles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.stories.tsx'))
    .flatMap((file) => readFileSync(join(dir, file), 'utf8').match(/title: 'ABMEX\/AI\/[^']+'/g) ?? [])
    .map((title) => title.slice("title: '".length, -1));
}

describe('@abmex/ai components coverage', () => {
  it('exports every AI-domain name', () => {
    const missing = AI_NAMES.filter((name) => !(name in components));
    expect(missing).toEqual([]);
  });

  it('lists every exported component and hook, so a new export cannot skip its story', () => {
    const exported = Object.keys(components).filter((name) => /^(use[A-Z]|[A-Z]\w*[a-z])/.test(name) && typeof components[name as keyof typeof components] !== 'string');
    expect(exported.filter((name) => !AI_NAMES.includes(name) && !AI_NAMES.includes(SHOWN_IN[name] ?? ''))).toEqual([]);
  });

  it('has one ABMEX/AI story per name, all in @abmex/ai', () => {
    const titles = storyTitles(join(root, 'packages/ai/src/components')).map((title) => title.split('/').pop());
    expect([...titles].sort()).toEqual([...AI_NAMES].sort());
  });

  it('leaves no ABMEX/AI story title in v1', () => {
    expect(storyTitles(join(root, 'packages/ui/src'))).toEqual([]);
  });
});
