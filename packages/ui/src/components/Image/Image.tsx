import type { CSSProperties } from 'react';
import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { usePart } from '../../internal/part';
import type { PartOwnProps, PartProps } from '../../internal/part';

export interface ImageOwnProps extends PartOwnProps {
  /** Required: describe the picture, or pass '' when it is decorative. */
  alt: string;
  /** CSS aspect-ratio, such as '16 / 9'. */
  aspectRatio?: CSSProperties['aspectRatio'];
}
export type ImageProps = PartProps<'img'> & Omit<ImageOwnProps, keyof PartOwnProps>;

/** Picture that covers its box. */
export const Image = (({ aspectRatio, style, ...input }: PropBag & { aspectRatio?: CSSProperties['aspectRatio']; style?: CSSProperties }) => usePart(
  { ...input, style: aspectRatio === undefined ? style : { aspectRatio, ...style } },
  { slot: 'image', element: 'img', className: 'max-w-full object-cover animate-fade-in' },
).render()) as unknown as PrimitiveComponent<'img', ImageOwnProps, PrimitiveState>;
