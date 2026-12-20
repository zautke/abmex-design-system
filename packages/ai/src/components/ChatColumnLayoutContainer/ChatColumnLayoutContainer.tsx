// ChatColumnLayoutContainer: the fixed region `chat-column` of the chat layout, on the ui-v2 LayoutContainer. Pass the chat column's content as children.
// v1 took an `options` object (display, direction, gap, overflow, contain); here those are the
// LayoutContainer props (display, direction, gap on the spacing scale) plus `contain`, and overflow is a class.
import { LayoutContainer, type LayoutContainerProps } from '@abmex/ui-v2/LayoutContainer';
import { cn } from '../cn';

export interface ChatColumnLayoutContainerProps extends LayoutContainerProps {
  /**
   * CSS `contain` value. Pass `none` to turn containment off.
   * @default 'inline-size layout paint'
   */
  contain?: string;
  /**
   * Classes added after the identity class `abmex-ChatColumnLayoutContainer` and the default classes.
   * @default 'abmex-ChatColumnLayoutContainer'
   */
  className?: string;
}

export function ChatColumnLayoutContainer({ contain = 'inline-size layout paint', display = 'block', gap = 'none', className, style, ...props }: ChatColumnLayoutContainerProps) {
  return (
    <LayoutContainer
      data-slot="chat-column-layout-container"
      data-layout-container="true"
      data-layout-region="chat-column"
      display={display}
      gap={gap}
      {...props}
      style={{ contain, ...style }}
      className={cn('abmex-ChatColumnLayoutContainer layout-container min-h-0 max-h-full max-w-full overflow-hidden', className)}
    />
  );
}
