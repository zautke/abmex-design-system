// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ResizableTableContainer } from './index';
import manifest from './ResizableTableContainer.manifest.json';

afterEach(cleanup);

describe('ResizableTableContainer (atom on RAC ResizableTableContainer)', () => {
  it('renders its scrolling wrapper with no provider (resizing itself is covered in Table.test)', () => {
    const { container } = render(<ResizableTableContainer>content</ResizableTableContainer>);
    expectAnatomy(container, manifest, { all: true });
    expect(container.firstElementChild!.classList).toContain('overflow-auto');
  });
});
