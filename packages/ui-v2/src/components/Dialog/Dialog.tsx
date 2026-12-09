// Dialog: a compound on RAC Dialog. RAC's Dialog provides HeadingContext
// (slot "title", which labels the dialog), TextContext (slot "description")
// and ButtonContext (slot "close", which closes it). The parts are the ABMEX
// components in those slots (CCC-5/7): Title (Heading), Description (Text),
// Close (Button). Put a Dialog in a Popover or a Modal; open it with RAC's
// DialogTrigger, re-exported here unchanged because it renders no element.
import type { ReactElement, Ref } from 'react';
import { Dialog as RACDialog, type DialogProps as RACDialogProps } from 'react-aria-components/Dialog';
import { tv } from 'tailwind-variants';
import { createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { Heading, type HeadingProps } from '../Heading/Heading';
import { Text, type TextProps } from '../Text/Text';

export { DialogTrigger } from 'react-aria-components/Dialog';
export type { DialogTriggerProps } from 'react-aria-components/Dialog';

/** Dialog's look as a recipe, one function per part (OD-1). */
export const dialogVariants = tv({
  slots: { root: 'flex flex-col gap-3 p-4 text-fg outline-none', title: '', description: '', close: '' },
});
const styles = dialogVariants();

export type DialogOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Dialog?: DialogOwnProps }
}

export interface DialogProps extends RACDialogProps, DialogOwnProps {
  /**
   * Classes added after the identity class `abmex-Dialog` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Dialog'
   */
  className?: RACDialogProps['className'];
  ref?: Ref<HTMLElement>;
}
export type DialogTitleProps = Omit<HeadingProps, 'slot'>;
export type DialogDescriptionProps = Omit<TextProps, 'slot'>;
export type DialogCloseProps = Omit<ButtonProps, 'slot'>;

const [Scope, usePart] = createCompoundContext<StyleContract>('Dialog');

function Root(input: DialogProps) {
  const { unstyled, className, ...props } = useDefaults('Dialog', input);
  return (
    <Scope value={{ unstyled }}>
      <RACDialog data-slot="dialog" {...props} className={mergeClassName(className, unstyled, 'abmex-Dialog', styles.root())} />
    </Scope>
  );
}

/** `Dialog` (root) with `.Title`, `.Description`, `.Close`. */
export const Dialog = Object.assign(Root, {
  Title: partOf<DialogTitleProps>(usePart, 'Dialog', 'Title', Heading, { slot: 'title', preset: { size: 'lg' }, defaults: styles.title() }),
  Description: partOf<DialogDescriptionProps>(usePart, 'Dialog', 'Description', Text as (props: DialogDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted', as: 'p' },
    defaults: styles.description(),
  }),
  Close: partOf<DialogCloseProps>(usePart, 'Dialog', 'Close', Button as (props: DialogCloseProps) => ReactElement, {
    slot: 'close',
    preset: { variant: 'outline' },
    defaults: styles.close(),
  }),
});
