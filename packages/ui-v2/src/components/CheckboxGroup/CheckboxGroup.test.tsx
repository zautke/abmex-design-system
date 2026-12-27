// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Checkbox } from '../Checkbox';
import { CheckboxGroup } from './index';
import manifest from './CheckboxGroup.manifest.json';

afterEach(cleanup);

describe('CheckboxGroup (compound on RAC CheckboxGroup)', () => {
  it('ABMEX Checkboxes share the group state through RAC context; labelled and described; FormData', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <CheckboxGroup name="topics" defaultValue={['news']} onChange={onChange} isInvalid>
          <CheckboxGroup.Label>Topics</CheckboxGroup.Label>
          <Checkbox value="news">News</Checkbox>
          <Checkbox value="tips">Tips</Checkbox>
          <CheckboxGroup.Description>Pick any.</CheckboxGroup.Description>
          <CheckboxGroup.FieldError>Pick one.</CheckboxGroup.FieldError>
        </CheckboxGroup>
      </form>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('group', { name: 'Topics' })).toBeTruthy();
    await user.click(screen.getByText('Tips'));
    expect(onChange).toHaveBeenLastCalledWith(['news', 'tips']);
    expect(new FormData(container.querySelector('form')!).getAll('topics')).toEqual(['news', 'tips']);
  });
});
