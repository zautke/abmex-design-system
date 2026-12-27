// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Link } from '../Link';
import { NavigationTree } from './index';
import manifest from './NavigationTree.manifest.json';

afterEach(cleanup);

describe('NavigationTree (atom with parts on RAC NavigationTree)', () => {
  it('nested ABMEX Links in Items, a Section with a Header', () => {
    const { container } = render(
      <NavigationTree aria-label="Docs">
        <NavigationTree.Section>
          <NavigationTree.Header>Guides</NavigationTree.Header>
          <NavigationTree.Item id="intro" textValue="Intro">
            <NavigationTree.ItemContent><Link href="#intro">Intro</Link></NavigationTree.ItemContent>
          </NavigationTree.Item>
        </NavigationTree.Section>
      </NavigationTree>,
    );
    expectAnatomy(container, manifest);
    expect(screen.getByText('Intro').closest('[data-slot="navigation-tree-item"]')).toBeTruthy();
  });
});
