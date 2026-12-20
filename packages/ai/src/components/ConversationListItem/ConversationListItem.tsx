// ConversationListItem: one row of the conversations list: select, inline rename, overflow menu.
// Composed from ui-v2 Button, Input, Menu (in a MenuTrigger) and Popover.
//
// Keyboard and screen-reader contract kept from v1:
//   1. The row is a real button, so Tab and Enter work.
//   2. The overflow menu is a React Aria menu: roles, arrow keys, Escape and focus return.
// The rename input is a sibling of the select button, never a child: a button nested in a button
// is invalid HTML.
//
// Delete is a two-state confirm, mirroring the rename idiom (local state stands in for a dialog):
// choosing Delete swaps the overflow menu for an inline "Delete? [Delete] [Cancel]" cluster.
// Escape, Tab or click away, any other row action, or about 4 s of inactivity disarm it; only the
// explicit Delete button calls `onDelete`.
import { useEffect, useRef, useState } from 'react';
import type { LiHTMLAttributes, Ref } from 'react';
import { Button } from '@abmex/ui-v2/Button';
import { Input } from '@abmex/ui-v2/Input';
import { Menu, MenuTrigger } from '@abmex/ui-v2/Menu';
import { Popover } from '@abmex/ui-v2/Popover';
import { cn } from '../cn';

/** What the row needs of a conversation; a fuller record (timestamps, title source) is accepted. */
export interface ConversationSummary {
  id: string;
  title: string;
}

export interface ConversationListItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'children' | 'onSelect'> {
  conversation: ConversationSummary;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  /** Omit to hide the Rename action entirely: the row has no rename affordance it cannot fulfil. */
  onRename?: ((id: string, title: string) => void) | undefined;
  /**
   * Classes added after the identity class `abmex-ConversationListItem` and the default classes.
   * @default 'abmex-ConversationListItem'
   */
  className?: string;
  ref?: Ref<HTMLLIElement>;
}

const ICON = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

function MessageSquare({ className }: { className?: string }) {
  return (
    <svg {...ICON} className={cn('size-3.5 shrink-0', className)}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function MoreVertical() {
  return (
    <svg {...ICON} className="size-4">
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  );
}

function Pencil() {
  return (
    <svg {...ICON} className="size-3.5">
      <path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

function Trash() {
  return (
    <svg {...ICON} className="size-3.5">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}

export function ConversationListItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
  onRename,
  className,
  ...props
}: ConversationListItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(conversation.title);
  const [pendingDelete, setPendingDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const deleteGroupRef = useRef<HTMLDivElement>(null);
  const deleteConfirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (!pendingDelete) return;
    deleteConfirmRef.current?.focus();
    // Clicking or tapping elsewhere cancels. Blur alone can't carry this: Safari
    // and macOS Firefox don't move focus to buttons on pointer click.
    const onPointerDown = (e: PointerEvent) => {
      if (!deleteGroupRef.current?.contains(e.target as Node)) setPendingDelete(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    const timer = window.setTimeout(() => setPendingDelete(false), 4000);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.clearTimeout(timer);
    };
  }, [pendingDelete]);

  const commitRename = () => {
    const next = draftTitle.trim();
    // An empty title is a cancel, not a destructive rename to "".
    if (next && next !== conversation.title) onRename?.(conversation.id, next);
    setIsEditing(false);
  };

  const startRename = () => {
    setPendingDelete(false); // any other row action disarms the confirm
    setDraftTitle(conversation.title);
    setIsEditing(true);
  };

  const confirmDelete = () => {
    setPendingDelete(false);
    onDelete(conversation.id);
  };

  return (
    <li
      data-slot="conversation-list-item"
      {...props}
      className={cn(
        'abmex-ConversationListItem group relative flex items-center justify-between gap-2 rounded-base p-2 transition-colors',
        isActive ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg hover:bg-surface-2 hover:text-fg-strong',
        className,
      )}
    >
      {isEditing ? (
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <MessageSquare className="text-fg-muted" />
          <Input
            ref={inputRef}
            type="text"
            aria-label={`Rename ${conversation.title}`}
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename();
              if (e.key === 'Escape') setIsEditing(false);
            }}
            onBlur={commitRename}
            className="h-7 min-w-0 flex-1 px-1.5 py-0.5"
          />
        </div>
      ) : pendingDelete ? (
        <>
          <span className="truncate text-sm">{conversation.title}</span>
          <div
            ref={deleteGroupRef}
            role="group"
            aria-label="Confirm delete conversation"
            className="flex shrink-0 items-center gap-1"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation(); // cancel the confirm, not the drawer
                setPendingDelete(false);
              }
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPendingDelete(false);
            }}
          >
            <span className="text-xs text-danger">Delete?</span>
            <Button ref={deleteConfirmRef} variant="ghost" size="sm" onPress={confirmDelete} className="text-danger">
              Delete
            </Button>
            <Button variant="ghost" size="sm" onPress={() => setPendingDelete(false)}>
              Cancel
            </Button>
          </div>
        </>
      ) : (
        <>
          <Button
            unstyled
            onPress={() => onSelect(conversation.id)}
            {...(isActive ? { 'aria-current': 'true' as const } : {})}
            className="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-focus"
          >
            <MessageSquare className={isActive ? 'text-primary-soft-fg' : 'text-fg-muted'} />
            <span className="truncate text-sm">{conversation.title}</span>
          </Button>

          <MenuTrigger>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Options for ${conversation.title}`}
              className="shrink-0 opacity-0 transition group-hover:opacity-100 pressed:opacity-100 focus-visible:opacity-100"
            >
              <MoreVertical />
            </Button>
            <Popover>
              <Menu
                onAction={(key) => {
                  if (key === 'rename') startRename();
                  if (key === 'delete') setPendingDelete(true);
                }}
              >
                {onRename ? (
                  <Menu.Item id="rename" textValue="Rename" className="flex items-center gap-2">
                    <Pencil />
                    Rename
                  </Menu.Item>
                ) : null}
                <Menu.Item id="delete" textValue="Delete" className="flex items-center gap-2 text-danger">
                  <Trash />
                  Delete
                </Menu.Item>
              </Menu>
            </Popover>
          </MenuTrigger>
        </>
      )}
    </li>
  );
}
