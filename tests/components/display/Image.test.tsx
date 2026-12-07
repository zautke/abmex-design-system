// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Image } from '../../../packages/ui/src/components/display';

afterEach(cleanup);

describe('Image', () => {
  it('renders an img with alt, aspect ratio and data-slot', () => {
    const ref = createRef<HTMLImageElement>();
    render(<Image ref={ref} src="/p.png" alt="Harbour" aspectRatio="16 / 9" style={{ width: 10 }} />);
    const img = screen.getByRole('img', { name: 'Harbour' }) as HTMLImageElement;
    expect(img).toBe(ref.current);
    expect(img.dataset.slot).toBe('image');
    expect(img.style.aspectRatio).toBe('16 / 9');
    expect(img.style.width).toBe('10px');
    expect(img.className).toContain('object-cover');
  });
  it('as, unstyled and slotProps work', () => {
    const Picture = (props: Record<string, unknown>) => <img {...props} data-custom="yes" />;
    render(<Image as={Picture} src="/p.png" alt="" unstyled slotProps={{ root: { title: 't' } }} />);
    const img = document.querySelector<HTMLImageElement>('[data-slot="image"]')!;
    expect(img.dataset.custom).toBe('yes');
    expect(img.className).toBe('');
    expect(img.title).toBe('t');
  });
});
