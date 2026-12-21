// AttachmentStrip: pending image chips above the composer's textarea. Presentation only: the host
// owns ingest, storage and the object URLs (and revokes them). The × is a ui-v2 Button.
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { Button } from '@abmex/ui-v2/Button';
import { cn } from '../cn';

export interface ComposerAttachment {
  id: string;
  name: string;
  /** Object URL (or data URL) for the thumbnail; absent while pending. */
  previewUrl?: string;
  /**
   * `removing`: the host has already taken the chip out of the sendable set
   * and keeps it here only for the pop-out; the strip calls `onRemove` once
   * more when that animation ends so the host can drop it for real.
   */
  status: 'pending' | 'ready' | 'error' | 'removing';
  /** Shown as the tile's title when status is 'error'. */
  error?: string;
}

export interface AttachmentStripProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children'> {
  attachments: ComposerAttachment[];
  /**
   * Called on × (host: mark `removing`, or drop at once when the user prefers reduced motion,
   * because then the pop-out never plays) and again when the pop-out ends (host: drop).
   */
  onRemove?: ((id: string) => void) | undefined;
  /**
   * Classes added after the identity class `abmex-AttachmentStrip` and the default classes.
   * @default 'abmex-AttachmentStrip'
   */
  className?: string;
  ref?: Ref<HTMLUListElement>;
}

export function AttachmentStrip({ attachments, onRemove, className, ...props }: AttachmentStripProps) {
  if (attachments.length === 0) return null;
  return (
    <ul
      aria-label="Pending attachments"
      data-slot="attachment-strip"
      {...props}
      className={cn('abmex-AttachmentStrip flex flex-wrap gap-2 px-2 pt-2', className)}
    >
      {attachments.map((a) => (
        <li
          key={a.id}
          title={a.status === 'error' ? a.error ?? 'Could not attach' : a.name}
          data-status={a.status}
          // `overflow-visible` on the tile, `overflow-hidden` on the inner frame:
          // the × sits on the corner arc and must not be clipped. The pop-in and pop-out are
          // tw-animate-css enter/exit, which the reduced-motion variant switches off.
          className={cn(
            'group relative m-1.5 size-14',
            a.status === 'removing'
              ? 'motion-safe:animate-out motion-safe:animation-duration-pop motion-safe:fade-out motion-safe:zoom-out-75 motion-safe:fill-mode-forwards'
              : 'motion-safe:animate-in motion-safe:animation-duration-pop motion-safe:fade-in motion-safe:zoom-in-75',
          )}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && e.animationName === 'exit') onRemove?.(a.id);
          }}
        >
          <div
            className={cn(
              'size-full overflow-hidden rounded-lg border bg-field',
              a.status === 'error' ? 'border-danger' : 'border-border',
            )}
          >
            {a.previewUrl ? (
              <img src={a.previewUrl} alt={a.name} className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center text-xs text-fg-muted">
                {a.status === 'error' ? '!' : '…'}
              </div>
            )}
            {a.status === 'pending' && <div className="absolute inset-0 animate-pulse rounded-lg bg-backdrop" aria-hidden />}
          </div>
          {onRemove && <CornerRemoveButton label={`Remove ${a.name}`} onClick={() => onRemove(a.id)} />}
        </li>
      ))}
    </ul>
  );
}

export interface CornerRemoveButtonProps {
  label: string;
  onClick: () => void;
  /** Swap the × for another glyph (e.g. a restore arrow). */
  children?: ReactNode;
  pressed?: boolean;
  className?: string;
}

function X() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-3" aria-hidden>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

/**
 * The remove badge: a disc with a × whose centre sits on the tile's rounded corner. Shown only
 * while the tile (a `group` ancestor) is hovered, or while the button itself has keyboard focus;
 * the opaque overlay disc keeps it legible on dark thumbnails when it does appear.
 */
export function CornerRemoveButton({ label, onClick, children, pressed, className }: CornerRemoveButtonProps) {
  return (
    <Button
      unstyled
      aria-label={label}
      {...(pressed !== undefined ? { 'aria-pressed': pressed } : {})}
      onPress={onClick}
      className={cn(
        'absolute -right-1.5 -top-1.5 z-10 flex size-4 items-center justify-center rounded-full border border-border-strong bg-overlay text-fg-strong shadow-overlay opacity-0 transition-[opacity,transform] group-hover:opacity-100 hovered:scale-110 focus:outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-focus',
        className,
      )}
    >
      {children ?? <X />}
    </Button>
  );
}

/**
 * Image files from a paste or drop, extracted SYNCHRONOUSLY: the DataTransfer is only readable
 * while the event is dispatching. `files` wins when present (file-manager copies, drops);
 * otherwise the bitmap/html+png `items` path. Never both: they describe the same data.
 */
export function imageFilesFromDataTransfer(dt: DataTransfer | null | undefined): File[] {
  if (!dt) return [];
  const fromFiles = Array.from(dt.files ?? []).filter((f) => f.type.startsWith('image/') || f.type === '');
  if (fromFiles.length > 0) return fromFiles.filter((f) => f.type.startsWith('image/') || looksLikeImageName(f.name));
  const out: File[] = [];
  for (const item of Array.from(dt.items ?? [])) {
    if (item.kind !== 'file' || !item.type.startsWith('image/')) continue;
    const file = item.getAsFile();
    if (file) out.push(file);
  }
  return out;
}

function looksLikeImageName(name: string): boolean {
  return /\.(png|jpe?g|gif|webp|bmp|heic|heif|avif)$/i.test(name);
}
