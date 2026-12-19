// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Text } from '../Text';
import { DropZone } from './index';
import manifest from './DropZone.manifest.json';

afterEach(cleanup);

describe('DropZone (atom on RAC DropZone)', () => {
  it('renders with no provider; RAC adds its keyboard/screen reader drop button, labelled by the ABMEX Text in slot "label"', () => {
    const { container } = render(<DropZone><Text slot="label">Drop files here</Text></DropZone>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('button', { name: /Drop files here/ })).toBeTruthy();
  });
});
