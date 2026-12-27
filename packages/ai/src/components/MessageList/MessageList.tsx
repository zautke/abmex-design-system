// MessageList: the scrolling log of messages. Owns the auto-scroll contract: follow the tail until the
// user scrolls away, then hold position until they ask to resume or send a message.
import { Fragment, isValidElement, useEffect, useMemo, useRef, useState, type HTMLAttributes, type Key, type ReactNode, type Ref } from 'react';
import { useWindowedRows } from '@abmex/ui-v2';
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
  /** Text of the resume pill. @default '↓ Resume' */
  resumeLabel?: ReactNode;
  /**
   * Whether assistive technology reads new messages as they arrive. A `windowed` list mounts old messages while the
   * reader scrolls, and a live region would read those aloud too: set `off` there and announce finished replies yourself.
   * @default 'polite', or 'off' with `windowed`
   */
  live?: 'polite' | 'off';
  /**
   * Mount only the messages near the viewport, for conversations of any length. Every child must then be one element
   * with a `key`, directly or in an array; a fragment counts as one child and does not work. The list follows its end
   * by itself while a message grows, needs no `scrollKey` for that, and holds the reader's place when messages are added
   * or change height above it. Choose it when the list mounts: changing it later starts the list again.
   * @default false
   */
  windowed?: boolean;
  /** `windowed`: the likely height of a message not shown yet, in CSS pixels. The nearer the truth, the steadier the scrollbar. @default 80 */
  estimateRowSize?: number | ((index: number) => number);
  /** Accessible name of the log. @default 'Chat history' */
  label?: string;
  /**
   * Classes added after the identity class `abmex-MessageList` and the default classes.
   * @default 'abmex-MessageList'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

const LOG = 'relative flex min-w-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden px-3 py-4';

/** The pill that returns a list to its end. v1 exported it as ScrollResumeButton; here it is private. */
function ResumeButton({ onPress, children }: { onPress: () => void; children: ReactNode }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onPress={onPress}
      className="absolute bottom-3 right-3 z-10 rounded-full bg-overlay text-xs text-fg-muted shadow-sm hover:text-fg-strong"
    >
      {children}
    </Button>
  );
}

/** The children as rows with their keys. Walks nested arrays, as React does, without copying a single element. */
function rowsOf(children: ReactNode, path = ''): { key: Key; node: ReactNode }[] {
  if (!Array.isArray(children)) return children == null || typeof children === 'boolean' ? [] : [{ key: (isValidElement(children) && children.key) || `${path}.`, node: children }];
  return children.flatMap((child: ReactNode, i) => {
    if (Array.isArray(child)) return rowsOf(child, `${path}.${i}`);
    if (child == null || typeof child === 'boolean') return [];
    return { key: (isValidElement(child) && child.key) || `${path}.${i}`, node: child };
  });
}

/** What both kinds of log take from the root, which has filled in the defaults. */
type LogProps = { [K in 'children' | 'scrollKey' | 'lastFromUser' | 'onScrollStateChange' | 'showResumeButton' | 'resumeLabel' | 'label' | 'live']: MessageListProps[K] | undefined };

function WindowedLog({ children, scrollKey, lastFromUser, onScrollStateChange, showResumeButton, resumeLabel, label, live, estimateRowSize = 80 }: LogProps & { estimateRowSize: MessageListProps['estimateRowSize'] | undefined }) {
  const rows = useMemo(() => rowsOf(children), [children]);
  const { scrollerProps, items, atEnd, scrollToEnd } = useWindowedRows<HTMLUListElement>({ keys: useMemo(() => rows.map((row) => row.key), [rows]), estimateSize: estimateRowSize });
  // Refs, not deps: each effect answers one change only.
  const latest = useRef({ lastFromUser, onScrollStateChange });
  latest.current = { lastFromUser, onScrollStateChange };
  useEffect(() => {
    if (latest.current.lastFromUser) scrollToEnd();
  }, [scrollKey, scrollToEnd]);
  const reported = useRef(true);
  useEffect(() => {
    if (reported.current === atEnd) return;
    reported.current = atEnd;
    latest.current.onScrollStateChange?.({ atBottom: atEnd, frozen: !atEnd });
  }, [atEnd]);
  return (
    <>
      <ul {...scrollerProps} role="log" aria-label={label} aria-live={live} tabIndex={0} className={cn(LOG, '*:shrink-0')}>
        {items.map((item) =>
          item.type === 'row'
            ? <Fragment key={item.key}>{rows[item.index]!.node}</Fragment>
            : <li key={item.key} role="presentation" aria-hidden style={{ height: item.size }} />)}
      </ul>
      {showResumeButton && !atEnd && <ResumeButton onPress={scrollToEnd}>{resumeLabel}</ResumeButton>}
    </>
  );
}

function FullLog({
  children,
  scrollKey,
  streaming = false,
  lastFromUser = false,
  onScrollStateChange,
  showResumeButton,
  resumeLabel,
  label,
  live,
}: LogProps & { streaming: boolean | undefined }) {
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
    <>
      <ul
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-label={label}
        aria-live={live}
        // `relative`: the scroller must be the containing block of absolutely
        // positioned descendants (e.g. TaskList's `sr-only` status labels).
        // Unpositioned, they resolve against the wrapper above, escape this
        // clip at their static y and inflate every overflow:hidden ancestor.
        className={LOG}
      >
        {children}
      </ul>
      {showResumeButton && showResume && <ResumeButton onPress={resumeScroll}>{resumeLabel}</ResumeButton>}
    </>
  );
}

function Root({
  windowed = false,
  live = windowed ? 'off' : 'polite',
  showResumeButton = true,
  resumeLabel = '↓ Resume',
  label = 'Chat history',
  children, scrollKey, streaming, lastFromUser, onScrollStateChange, estimateRowSize,
  className,
  ...props
}: MessageListProps) {
  const shared = { children, scrollKey, lastFromUser, onScrollStateChange, showResumeButton, resumeLabel, label, live };
  return (
    <div data-slot="message-list" {...props} className={cn('abmex-MessageList relative flex min-h-0 min-w-0 flex-1 flex-col', className)}>
      {windowed ? <WindowedLog {...shared} estimateRowSize={estimateRowSize} /> : <FullLog {...shared} streaming={streaming} />}
    </div>
  );
}

export interface MessageListSkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** How many lines of text to stand in for. @default 3 */
  lines?: number;
}

/** Stands in for a message's text until it is ready; put it inside the bubble. Hidden from assistive technology. */
function Skeleton({ lines = 3, className, ...props }: MessageListSkeletonProps) {
  return (
    <div data-slot="message-list-skeleton" aria-hidden {...props} className={cn('abmex-MessageList-Skeleton w-60 max-w-full text-sm motion-safe:animate-pulse-subtle', className)}>
      {Array.from({ length: lines }, (_, i) => (
        // As high as a line of the text it stands for, so the row hardly moves when the text arrives.
        <div key={i} className="flex h-5 items-center"><span className={cn('h-2 rounded-base bg-surface-3', i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full')} /></div>
      ))}
    </div>
  );
}

/** `MessageList` (root) with `.Skeleton`, the placeholder for a message whose text is not ready. */
export const MessageList = Object.assign(Root, { Skeleton });
