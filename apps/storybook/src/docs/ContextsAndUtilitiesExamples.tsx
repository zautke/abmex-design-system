// Live examples for the docs page ABMEX/UI-v2/Contexts and utilities (ContextsAndUtilities.mdx).
// The page shows each exported function's source next to its result (partSource), so this file
// is formatted as the page should read. The React Aria contexts and utilities are being added to
// @abmex/ui-v2 on branch feat/ui-v2-audit-exports; until that lands they are imported from
// react-aria-components here, on the lines marked AUDIT-MERGE.
import { useContext, useState, type HTMLAttributes } from 'react';
import * as ReactAria from 'react-aria-components'; // AUDIT-MERGE: import from @abmex/ui-v2
import {
  ButtonContext,
  DEFAULT_SLOT,
  LabelContext,
  LinkContext,
  OverlayTriggerStateContext,
  Provider,
  useContextProps,
} from 'react-aria-components'; // AUDIT-MERGE: import from @abmex/ui-v2
import { ComponentDefaultsProvider } from '../../../../packages/ui-v2/src/contract/contract';
import { Button } from '../../../../packages/ui-v2/src/components/Button';
import { Dialog, DialogTrigger } from '../../../../packages/ui-v2/src/components/Dialog';
import { Link } from '../../../../packages/ui-v2/src/components/Link';
import { Popover } from '../../../../packages/ui-v2/src/components/Popover';
import { TextField } from '../../../../packages/ui-v2/src/components/TextField';
import { ToggleButton } from '../../../../packages/ui-v2/src/components/ToggleButton';

/** Every React Aria context, read from the package at run time: props contexts, then state contexts. */
export function ContextList() {
  const names = Object.keys(ReactAria)
    .filter((name) => name.endsWith('Context'))
    .sort();
  const groups = [
    { title: 'Props contexts', names: names.filter((name) => !name.endsWith('StateContext')) },
    { title: 'State contexts', names: names.filter((name) => name.endsWith('StateContext')) },
  ];
  return (
    <div data-mode="light" className="sb-unstyled flex flex-col gap-4 text-sm text-fg">
      {groups.map((group) => (
        <section key={group.title}>
          <h4 className="mb-2 font-medium">
            {group.title} ({group.names.length})
          </h4>
          <ul className="columns-2 gap-6 md:columns-3">
            {group.names.map((name) => (
              <li key={name}>
                <code>{name}</code>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function ProviderExample() {
  const [isLocked, setLocked] = useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleButton isSelected={isLocked} onChange={setLocked}>
        Lock the document
      </ToggleButton>
      <Provider
        values={[
          [ButtonContext, { isDisabled: isLocked }],
          [LinkContext, { isDisabled: isLocked }],
        ]}
      >
        <div className="flex items-center gap-2">
          <Button variant="outline">Rename</Button>
          <Button variant="outline">Move</Button>
          <Link href="#history">Open history</Link>
        </div>
      </Provider>
    </div>
  );
}

export function SlotsExample() {
  const [seats, setSeats] = useState(3);
  return (
    <ButtonContext.Provider
      value={{
        slots: {
          [DEFAULT_SLOT]: {},
          decrement: {
            'aria-label': 'Fewer seats',
            isDisabled: seats === 0,
            onPress: () => setSeats(seats - 1),
          },
          increment: {
            'aria-label': 'More seats',
            onPress: () => setSeats(seats + 1),
          },
        },
      }}
    >
      <div className="flex items-center gap-2">
        <Button slot="decrement" variant="outline">
          −
        </Button>
        <span>{seats} seats</span>
        <Button slot="increment" variant="outline">
          +
        </Button>
        <Button variant="ghost" onPress={() => setSeats(3)}>
          Reset
        </Button>
      </div>
    </ButtonContext.Provider>
  );
}

export function PopoverCloseButton() {
  const state = useContext(OverlayTriggerStateContext);
  return (
    <Button variant="outline" size="sm" onPress={() => state?.close()}>
      Got it
    </Button>
  );
}

export function StateContextExample() {
  return (
    <DialogTrigger>
      <Button variant="outline">What changed?</Button>
      <Popover placement="bottom start">
        <Dialog
          aria-label="What changed"
          className="flex max-w-64 flex-col items-start gap-2"
        >
          Projects now keep 30 days of history.
          <PopoverCloseButton />
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}

export function CaptionLabel(props: HTMLAttributes<HTMLLabelElement>) {
  const [labelProps, ref] = useContextProps(props, undefined, LabelContext);
  return (
    <label
      {...labelProps}
      ref={ref}
      className="text-xs tracking-wide text-fg-muted uppercase"
    />
  );
}

export function ContextPropsExample() {
  return (
    <TextField className="flex max-w-64 flex-col gap-1">
      <CaptionLabel>Project name</CaptionLabel>
      <TextField.Input />
    </TextField>
  );
}

export function DefaultsExample() {
  return (
    <ComponentDefaultsProvider
      defaults={{ Button: { variant: 'outline', size: 'sm' } }}
    >
      <div className="flex items-center gap-2">
        <Button>Rename</Button>
        <Button>Move</Button>
        <Button variant="solid">Save</Button>
      </div>
    </ComponentDefaultsProvider>
  );
}
