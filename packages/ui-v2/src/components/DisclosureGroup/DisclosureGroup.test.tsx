// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Disclosure } from '../Disclosure';
import { DisclosureGroup } from './index';
import manifest from './DisclosureGroup.manifest.json';

afterEach(cleanup);

const Item = ({ id, title }: { id: string; title: string }) => (
  <Disclosure id={id}>
    <Disclosure.Heading><Disclosure.Trigger>{title}</Disclosure.Trigger></Disclosure.Heading>
    <Disclosure.Panel>{title} body</Disclosure.Panel>
  </Disclosure>
);

describe('DisclosureGroup (atom on RAC DisclosureGroup)', () => {
  it('only one ABMEX Disclosure is expanded at a time, through RAC group state', async () => {
    const user = userEvent.setup();
    const { container } = render(<DisclosureGroup><Item id="a" title="Alpha" /><Item id="b" title="Beta" /></DisclosureGroup>);
    expectAnatomy(container, manifest);
    await user.click(screen.getByRole('button', { name: 'Alpha' }));
    await user.click(screen.getByRole('button', { name: 'Beta' }));
    expect(screen.getByRole('button', { name: 'Alpha' }).getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByRole('button', { name: 'Beta' }).getAttribute('aria-expanded')).toBe('true');
  });
});
