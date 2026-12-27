// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AttachmentStrip, imageFilesFromDataTransfer, type ComposerAttachment } from './index';

afterEach(cleanup);

const sample: ComposerAttachment[] = [
  { id: 'a1', name: 'diagram.png', status: 'ready', previewUrl: 'data:image/png;base64,AA==' },
  { id: 'a2', name: 'photo.jpg', status: 'pending' },
  { id: 'a3', name: 'scan.heic', status: 'error', error: 'Could not read scan.heic.' },
];

// jsdom has no AnimationEvent, so React listens for the prefixed name there; send both.
function animationEnd(target: Element, animationName: string) {
  for (const type of ['animationend', 'webkitAnimationEnd']) {
    const event = new Event(type, { bubbles: true });
    Object.defineProperty(event, 'animationName', { value: animationName });
    fireEvent(target, event);
  }
}

describe('AttachmentStrip (on ui-v2 Button)', () => {
  it('renders nothing for an empty list', () => {
    const { container } = render(<AttachmentStrip attachments={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('lists the chips: thumbnail, pending and error titles', () => {
    render(<AttachmentStrip attachments={sample} />);
    const list = screen.getByRole('list', { name: 'Pending attachments' });
    expect(list.classList).toContain('abmex-AttachmentStrip');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('img', { name: 'diagram.png' })).toBeTruthy();
    expect(screen.getByTitle('Could not read scan.heic.')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('x calls onRemove with the id; the end of the pop-out calls it again', () => {
    const onRemove = vi.fn();
    const { rerender } = render(<AttachmentStrip attachments={sample} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove diagram.png' }));
    expect(onRemove).toHaveBeenLastCalledWith('a1');
    onRemove.mockClear();
    rerender(<AttachmentStrip attachments={[{ ...sample[0]!, status: 'removing' }]} onRemove={onRemove} />);
    const tile = screen.getByRole('listitem');
    animationEnd(tile, 'enter');
    expect(onRemove).not.toHaveBeenCalled();
    animationEnd(tile, 'exit');
    expect(onRemove).toHaveBeenCalledWith('a1');
  });

  it('passes className, DOM attributes and ref to the list', () => {
    let node: HTMLUListElement | null = null;
    render(<AttachmentStrip attachments={sample} className="mine" id="strip" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByRole('list'));
    expect(node!.id).toBe('strip');
    expect(node!.classList).toContain('mine');
  });
});

describe('imageFilesFromDataTransfer', () => {
  it('keeps image files and drops the rest', () => {
    const png = new File(['x'], 'a.png', { type: 'image/png' });
    const txt = new File(['x'], 'a.txt', { type: 'text/plain' });
    expect(imageFilesFromDataTransfer({ files: [png, txt] } as unknown as DataTransfer)).toEqual([png]);
    expect(imageFilesFromDataTransfer(null)).toEqual([]);
  });
});
