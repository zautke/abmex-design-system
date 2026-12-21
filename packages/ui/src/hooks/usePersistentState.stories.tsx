import preview from '@abmex/storybook/preview';
import { expect } from 'storybook/test';
import { Button } from '../primitives/foundation';
import { useControllableState, usePersistentState } from './usePersistentState';

/** With a key the count is written to localStorage and survives a reload; without one it lives in memory. */
function Counter({ storageKey, syncAcrossTabs }: { storageKey: string; syncAcrossTabs: boolean }) {
  const [count, setCount] = usePersistentState({ initialValue: 0, key: storageKey || undefined, syncAcrossTabs });
  return <Button onAction={() => setCount((current) => current + 1)}>{`Count: ${count}`}</Button>;
}

/** The parent's value wins when it passes one; otherwise the hook keeps its own. */
function Toggle({ value }: { value?: boolean }) {
  const [on, setOn] = useControllableState({ value, defaultValue: false });
  return <Button onAction={() => setOn((current) => !current)}>{on ? 'On' : 'Off'}</Button>;
}

const meta = preview.meta({
  title: 'ABMEX/UI/Hooks/usePersistentState',
  args: { storageKey: 'abmex-ui-hooks-usePersistentState-demo', syncAcrossTabs: false },
  render: ({ storageKey, syncAcrossTabs }) => <Counter storageKey={storageKey} syncAcrossTabs={syncAcrossTabs} />,
});

export const Default = meta.story({});

export const InMemory = meta.story({
  args: { storageKey: '' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Count: 0' }));
    await expect(canvas.getByRole('button', { name: 'Count: 1' })).toBeVisible();
  },
});

export const ControllableUncontrolled = meta.story({
  name: 'useControllableState, uncontrolled',
  render: () => <Toggle />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Off' }));
    await expect(canvas.getByRole('button', { name: 'On' })).toBeVisible();
  },
});

export const ControllableControlled = meta.story({
  name: 'useControllableState, controlled',
  render: () => <Toggle value />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'On' }));
    await expect(canvas.getByRole('button', { name: 'On' })).toBeVisible();
  },
});
