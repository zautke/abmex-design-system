// MessageList: the scrolling log of messages. Owns the auto-scroll contract: follow the tail until the
// user scrolls away, then hold position until they ask to resume or send a message.
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Button } from '@abmex/ui-v2/Button';
import { cn } from '../cn';

/** How close to the tail the scroll position must be to count as "at the bottom", in CSS pixels (a scroll metric, not a style). */
const AT_BOTTOM_THRESHOLD = 40;

export interface MessageListScrollState {
  atBottom: boolean;
  /** True when the user scrolled away from the tail and auto-scroll is suspended. */
  frozen: boolean;
}

export interface MessageListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The messages: `li` elements (ChatBubble, ModelBadgeRow, ...). */
  children: ReactNode;
  /**
   * WIRING: pass a value that changes whenever the timeline changes (the
   * history array itself, or its length). It is the auto-scroll effect's only
   * dependency; the list cannot see into `children` to know a message landed.
   */
  scrollKey?: unknown;
  /**
   * WIRING: true while the newest message is still streaming. Streaming appends
   * scroll instantly; anything else scrolls smoothly, so a settled reply doesn't
   * snap under the reader.
   */
  streaming?: boolean;
  /**
   * WIRING: true when the newest message came from the user. Sending unfreezes
   * the list and dismisses the resume pill: you always follow your own message
   * down, even if you had scrolled up to read history.
   */
  lastFromUser?: boolean;
  /** Fires whenever the user crosses the at-bottom threshold. */
  onScrollStateChange?: (state: MessageListScrollState) => void;
  /** Set false to suppress the built-in resume pill and render your own. */
  showResumeButton?: boolean;
  /** Accessible name of the log. @default 'Chat history' */
  label?: string;
  /**
   * Classes added after the identity class `abmex-MessageList` and the default classes.
   * @default 'abmex-MessageList'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function MessageList({
  children,
  scrollKey,
  streaming = false,
  lastFromUser = false,
  onScrollStateChange,
  showResumeButton = true,
  label = 'Chat history',
  className,
  ...props
}: MessageListProps) {
  const scrollRef = useRef<HTMLUListElement>(null);
  const userFrozen = useRef(false);
  const [showResume, setShowResume] = useState(false);

  // Refs, not deps: the effect must fire on timeline changes only. Including
  // these would re-scroll on unrelated re-renders and fight a frozen reader.
  const streamingRef = useRef(streaming);
  const lastFromUserRef = useRef(lastFromUser);
  streamingRef.current = streaming;
  lastFromUserRef.current = lastFromUser;

  // Scroll the log itself, never `scrollIntoView`: that walks and scrolls every
  // scrollable ancestor, overflow:hidden ones included, so any overflow in the
  // host's layout chain would shove the whole log out of the host viewport.
  const scrollToTail = (behavior: ScrollBehavior) => {
    const el = scrollRef.current;
    el?.scrollTo({ top: el.scrollHeight, behavior });
  };

  useEffect(() => {
    if (lastFromUserRef.current) {
      userFrozen.current = false;
      setShowResume(false);
    }
    if (userFrozen.current) return;
    scrollToTail(streamingRef.current ? 'instant' : 'smooth');
  }, [scrollKey]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < AT_BOTTOM_THRESHOLD;
    const nowFrozen = !atBottom;
    if (nowFrozen !== userFrozen.current) {
      userFrozen.current = nowFrozen;
      setShowResume(nowFrozen);
      onScrollStateChange?.({ atBottom, frozen: nowFrozen });
    }
  };

  const resumeScroll = () => {
    userFrozen.current = false;
    setShowResume(false);
    onScrollStateChange?.({ atBottom: true, frozen: false });
    scrollToTail('smooth');
  };

  return (
    <div data-slot="message-list" {...props} className={cn('abmex-MessageList relative flex min-h-0 min-w-0 flex-1 flex-col', className)}>
      <ul
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-label={label}
        aria-live="polite"
        // `relative`: the scroller must be the containing block of absolutely
        // positioned descendants (e.g. TaskList's `sr-only` status labels).
        // Unpositioned, they resolve against the wrapper above, escape this
        // clip at their static y and inflate every overflow:hidden ancestor.
        className="relative flex min-w-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden px-3 py-4"
      >
        {children}
      </ul>
      {/* The pill that returns a frozen list to the tail. v1 exported it as ScrollResumeButton; here it is private. */}
      {showResumeButton && showResume && (
        <Button
          variant="outline"
          size="sm"
          onPress={resumeScroll}
          className="absolute bottom-3 right-3 z-10 rounded-full bg-overlay text-xs text-fg-muted shadow-sm hover:text-fg-strong"
        >
          ↓ Resume
        </Button>
      )}
    </div>
  );
}
