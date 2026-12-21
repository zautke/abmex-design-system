// ConversationsDrawer: slide-in conversations panel.
//
// Deliberately not a ui-v2 Sheet or Modal: this panel is absolutely positioned inside the app
// shell (a side panel), while Sheet portals to the document body with modal semantics, which
// would cover the whole viewport. The shell stays bespoke; the parts inside it are ui-v2 (Button,
// SearchField through ConversationSearchField, Menu through ConversationListItem).
//
// Escape closes the drawer while it is open.
import { useEffect } from 'react';
import type { HTMLAttributes, Ref } from 'react';
import { Button } from '@abmex/ui-v2/Button';
import { ConversationEmptyState } from '../ConversationEmptyState';
import { ConversationListItem, type ConversationSummary } from '../ConversationListItem';
import { ConversationSearchField } from '../ConversationSearchField';
import { cn } from '../cn';

export interface ConversationsDrawerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
  isOpen: boolean;
  onClose: () => void;
  /**
   * WIRING: already filtered. The drawer renders what it is given: searching is the consumer's
   * job, because only the consumer knows whether that means a substring match in memory or a
   * query against an index.
   */
  conversations: ConversationSummary[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onRenameChat?: ((id: string, newTitle: string) => void) | undefined;
  /** Selecting a conversation or starting a new one dismisses the drawer. @default true */
  closeOnSelect?: boolean;
  /**
   * Classes added after the identity class `abmex-ConversationsDrawer` and the default classes.
   * @default 'abmex-ConversationsDrawer'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

function Plus() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function X() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ConversationsDrawer({
  isOpen,
  onClose,
  conversations,
  searchQuery,
  setSearchQuery,
  activeId,
  onSelect,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  closeOnSelect = true,
  className,
  ...props
}: ConversationsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSelect = (id: string) => {
    onSelect(id);
    if (closeOnSelect) onClose();
  };

  return (
    <>
      {isOpen && <div className="absolute inset-0 z-40 bg-backdrop transition-opacity" onClick={onClose} aria-hidden />}

      <div
        role="dialog"
        aria-label="Conversations"
        aria-hidden={!isOpen}
        data-slot="conversations-drawer"
        // The panel stays mounted so the slide transition can run in both directions; `inert`
        // keeps its controls out of the tab order while it is off-screen, which `display:none`
        // would have done for free but a transform cannot.
        inert={!isOpen ? true : undefined}
        {...props}
        className={cn(
          'abmex-ConversationsDrawer absolute bottom-0 left-0 top-0 z-50 flex w-3/4 max-w-70 flex-col border-r border-border bg-surface text-fg transition-transform duration-slow ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          className,
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border p-3">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onPress={() => {
              onNewChat();
              if (closeOnSelect) onClose();
            }}
          >
            <Plus />
            New Chat
          </Button>
          <Button variant="ghost" size="sm" aria-label="Close conversations" onPress={onClose}>
            <X />
          </Button>
        </div>

        <div className="border-b border-border p-3">
          <ConversationSearchField value={searchQuery} onChange={setSearchQuery} />
        </div>

        {conversations.length === 0 ? (
          <div className="flex-1 overflow-y-auto p-2">
            <ConversationEmptyState filtered={searchQuery.length > 0} />
          </div>
        ) : (
          <ul className="flex-1 space-y-1 overflow-y-auto p-2">
            {conversations.map((conversation) => (
              <ConversationListItem
                key={conversation.id}
                conversation={conversation}
                isActive={activeId === conversation.id}
                onSelect={handleSelect}
                onDelete={onDeleteChat}
                onRename={onRenameChat}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
