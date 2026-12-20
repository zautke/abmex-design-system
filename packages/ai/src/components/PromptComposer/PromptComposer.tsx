// PromptComposer: the chat input. A controlled textarea with readline keys, Enter/Shift+Enter
// binding, image paste and drop, an attachment strip, and a send or stop control. Fully controlled:
// the consumer owns the text, the attachments and the history. Composed from ui-v2 TextArea
// plus its sibling parts SendButton, StopButton, AttachmentStrip and InputBarKeyboardHandler.
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent, DragEvent, HTMLAttributes, ReactNode, Ref } from 'react';
import { useReadlineKeys } from '@abmex/ui-v2';
import { TextArea } from '@abmex/ui-v2/TextArea';
import { AttachmentStrip, imageFilesFromDataTransfer, type ComposerAttachment } from '../AttachmentStrip';
import { InputBarKeyboardHandler } from '../InputBarKeyboardHandler';
import { SendButton } from '../SendButton';
import { StopButton } from '../StopButton';
import { cn } from '../cn';

const MAX_TEXTAREA_HEIGHT = '7.5rem';

const DEFAULT_PLACEHOLDER_ENTER_SENDS = 'Ask anything… (⏎ to send, ⇧+⏎ for newline)';
const DEFAULT_PLACEHOLDER_SHIFT_ENTER_SENDS = 'Ask anything… (⇧+⏎ to send)';

export interface PromptComposerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onChange' | 'onDragOver' | 'onDragLeave' | 'onDrop'> {
  /** Controlled text. The composer never owns it and never clears it itself. */
  value: string;
  onChange: (next: string) => void;
  /**
   * Called with the trimmed text on submit. The consumer clears `value` and
   * records prompt history. With pending attachments the text may be empty.
   */
  onSend: (text: string) => void;
  onStop: () => void;
  streaming: boolean;
  disabled: boolean;
  /**
   * When true: ⇧⏎ sends, bare ⏎ inserts a newline. When false (default):
   * bare ⏎ sends, ⇧⏎ inserts a newline.
   */
  shiftEnterToSend?: boolean;
  /** Defaults to the binding-aware hint text matching `shiftEnterToSend`. */
  placeholder?: string;
  // WIRING: prompt history is not in the view. Pass the history callbacks from your own store to
  // enable ↑/↓/Esc recall. Omitted: those keys are swallowed and do nothing, which is correct
  // for a composer with no history.
  onHistoryUp?: () => void;
  onHistoryDown?: () => void;
  onCancelHistoryNavigation?: () => void;
  /**
   * Image attachments. The host owns ingest and storage: `onFiles` receives
   * the image `File`s the user pasted or dropped, `attachments` is what the
   * strip renders, `onRemoveAttachment` fires from a chip's ×. Omitting
   * `onFiles` leaves paste/drop as plain text (no image handling at all).
   */
  attachments?: ComposerAttachment[];
  onFiles?: (files: File[]) => void;
  onRemoveAttachment?: (id: string) => void;
  /** Toolbar content rendered before the send/stop control (settings, tools, …). */
  leading?: ReactNode;
  /** Toolbar content rendered after the send/stop control. */
  trailing?: ReactNode;
  /**
   * Classes added after the identity class `abmex-PromptComposer` and the default classes.
   * @default 'abmex-PromptComposer'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function PromptComposer({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  disabled,
  shiftEnterToSend = false,
  placeholder,
  onHistoryUp,
  onHistoryDown,
  onCancelHistoryNavigation,
  attachments = [],
  onFiles,
  onRemoveAttachment,
  leading,
  trailing,
  className,
  ...props
}: PromptComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [dragging, setDragging] = useState(false);

  const readlineOnKeyDown = useReadlineKeys(textareaRef, value, onChange);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    // scrollHeight is a measurement, so it is px; the cap is a length, so it is rem.
    el.style.height = `min(${el.scrollHeight}px, ${MAX_TEXTAREA_HEIGHT})`;
  }, [value]);

  const hasReadyAttachments = attachments.some((a) => a.status === 'ready');
  const hasPendingAttachments = attachments.some((a) => a.status === 'pending');

  // After submit clears value, also reset textarea height back to its
  // single-row baseline so the toolbar doesn't stay at a multi-line height.
  function handleSubmit(): void {
    const text = value.trim();
    if (!text && !hasReadyAttachments) return;
    if (hasPendingAttachments) return;
    onSend(text);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }

  function handleInputChange(e: ChangeEvent<HTMLTextAreaElement>): void {
    // WIRING: a consumer that tracks prompt history must leave history-navigation mode in its
    // onChange; the view cannot know it is in that mode.
    onChange(e.currentTarget.value);
  }

  // Only claim the paste when it carried an image; plain text must still
  // land in the textarea through the browser's default action.
  function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>): void {
    if (!onFiles || disabled) return;
    const files = imageFilesFromDataTransfer(e.clipboardData);
    if (files.length === 0) return;
    e.preventDefault();
    onFiles(files);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>): void {
    if (!onFiles || disabled) return;
    if (!Array.from(e.dataTransfer.types).includes('Files')) return;
    // Without preventDefault the panel navigates to the dropped file.
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!dragging) setDragging(true);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>): void {
    setDragging(false);
    if (!onFiles || disabled) return;
    if (!Array.from(e.dataTransfer.types).includes('Files')) return;
    e.preventDefault();
    const files = imageFilesFromDataTransfer(e.dataTransfer);
    if (files.length > 0) onFiles(files);
  }

  const sendDisabled = disabled || hasPendingAttachments || (value.trim().length === 0 && !hasReadyAttachments);
  const resolvedPlaceholder =
    placeholder ?? (shiftEnterToSend ? DEFAULT_PLACEHOLDER_SHIFT_ENTER_SENDS : DEFAULT_PLACEHOLDER_ENTER_SENDS);

  return (
    <div
      data-slot="prompt-composer"
      {...props}
      className={cn('abmex-PromptComposer border-t border-border bg-surface px-3 py-2', className)}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div
        className={cn(
          'flex flex-col gap-1.5 rounded-xl border border-border bg-field focus-within:border-focus',
          dragging && 'border-dashed border-focus',
        )}
        data-dragging={dragging || undefined}
      >
        <AttachmentStrip attachments={attachments} onRemove={onRemoveAttachment} />
        <InputBarKeyboardHandler
          streaming={streaming}
          disabled={disabled}
          shiftEnterToSend={shiftEnterToSend}
          onSubmit={handleSubmit}
          onHistoryUp={onHistoryUp ?? noop}
          onHistoryDown={onHistoryDown ?? noop}
          onCancelHistoryNavigation={onCancelHistoryNavigation ?? noop}
        >
          {({ onKeyDown: keyboardOnKeyDown }) => (
            <TextArea
              unstyled
              ref={textareaRef}
              className="min-h-13 w-full resize-none rounded-xl bg-transparent px-3 pt-2 pb-0 text-sm text-fg placeholder:text-fg-muted focus:outline-none disabled:opacity-disabled"
              placeholder={resolvedPlaceholder}
              rows={3}
              value={value}
              onKeyDown={(e) => {
                readlineOnKeyDown(e);
                if (!e.defaultPrevented) keyboardOnKeyDown(e);
              }}
              onChange={handleInputChange}
              onPaste={handlePaste}
              disabled={disabled || streaming}
              aria-label="Chat input"
            />
          )}
        </InputBarKeyboardHandler>

        {/* Bottom toolbar: icon-only controls, no text. */}
        <div className="flex items-center gap-1 px-1.5 pb-1.5">
          {leading}
          <div className="ml-auto flex items-center gap-1">
            {streaming ? <StopButton onStop={onStop} /> : <SendButton onSend={handleSubmit} disabled={sendDisabled} />}
            {trailing}
          </div>
        </div>
      </div>
    </div>
  );
}

function noop(): void {
  /* history navigation not wired */
}
