// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ProgressList } from './index';
import manifest from './ProgressList.manifest.json';

afterEach(cleanup);

describe('ProgressList (atom with parts on RAC ProgressList)', () => {
  it('an ordered list of steps with every part and its identity', () => {
    const { container } = render(
      <ProgressList aria-label="Order" selectedKey="shipped">
        <ProgressList.Item id="placed"><ProgressList.ItemContent>Placed</ProgressList.ItemContent></ProgressList.Item>
        <ProgressList.Item id="shipped"><ProgressList.ItemContent>Shipped</ProgressList.ItemContent></ProgressList.Item>
      </ProgressList>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(container.querySelector('ol')).toBeTruthy();
  });
});
