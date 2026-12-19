import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { Ref, SyntheticEvent } from 'react';
import { composeRefs } from '../../primitives/foundation/contract';
import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { createScope, usePart } from '../../internal/part';
import type { Part, PartProps } from '../../internal/part';

export type AvatarImageStatus = 'idle' | 'loading' | 'loaded' | 'error';
export type AvatarProps = PartProps<'span'>;
export type AvatarImageProps = PartProps<'img'> & { alt: string; onStatusChange?: (status: AvatarImageStatus) => void };
export type AvatarFallbackProps = PartProps<'span'>;

interface AvatarContext { unstyled: boolean; status: AvatarImageStatus; setStatus: (status: AvatarImageStatus) => void }
const scope = createScope<AvatarContext>('Avatar');

// Built on the system's base layer, not the engine: the engine's avatar takes its behaviour from Radix,
// which the base-library ruling (docs/decisions/base-library.md, point 1) excludes.
const Root = ((input: PropBag) => {
  const [status, setStatus] = useState<AvatarImageStatus>('idle');
  const root = usePart(input, { slot: 'avatar', element: 'span', className: 'relative inline-flex size-10 shrink-0 overflow-hidden rounded-full bg-surface-2' });
  return <scope.Context value={{ unstyled: root.unstyled, status, setStatus }}>{root.render()}</scope.Context>;
}) as unknown as Part<'span'>;

/** Shown once loaded; until then, and on error, Avatar.Fallback shows instead. */
const Image = (({ onStatusChange, onLoad, onError, src, ref, ...input }: PropBag & { onStatusChange?: (s: AvatarImageStatus) => void; onLoad?: (e: SyntheticEvent<HTMLImageElement>) => void; onError?: (e: SyntheticEvent<HTMLImageElement>) => void; src?: string; ref?: Ref<HTMLImageElement> }) => {
  const ctx = scope.useScope('Image');
  const node = useRef<HTMLImageElement>(null);
  const { setStatus } = ctx;
  const update = useCallback((next: AvatarImageStatus) => { setStatus(next); onStatusChange?.(next); }, [setStatus, onStatusChange]);
  useLayoutEffect(() => {
    if (!src) return update('error');
    // A cached image can finish before React attaches the load listener.
    const img = node.current;
    update(img?.complete && img.naturalWidth > 0 ? 'loaded' : 'loading');
  }, [src, update]);
  const root = usePart({
    ...input, src, ref: composeRefs(ref, node), hidden: ctx.status !== 'loaded',
    onLoad: (event: SyntheticEvent<HTMLImageElement>) => { onLoad?.(event); update('loaded'); },
    onError: (event: SyntheticEvent<HTMLImageElement>) => { onError?.(event); update('error'); },
  }, { slot: 'avatar-image', element: 'img', className: 'aspect-square size-full object-cover' }, ctx.unstyled);
  return root.render();
}) as unknown as PrimitiveComponent<'img', { alt: string; onStatusChange?: (status: AvatarImageStatus) => void; unstyled?: boolean }, PrimitiveState>;

const Fallback = ((input: PropBag) => {
  const ctx = scope.useScope('Fallback');
  const root = usePart(input, { slot: 'avatar-fallback', element: 'span', className: 'flex size-full items-center justify-center bg-surface-2 text-sm font-medium text-fg-muted' }, ctx.unstyled);
  return ctx.status === 'loaded' ? null : root.render();
}) as unknown as Part<'span'>;

/** Picture or initials for a person or entity. Parts: Image, Fallback. */
export const Avatar = Object.assign(Root, { Image, Fallback });
