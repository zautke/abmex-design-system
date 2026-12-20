// ChatMainLayoutContainer: the fixed region `chat-main` of the chat layout, on the ui-v2 LayoutContainer. Pass the main chat area's content as children.
// v1 took an `options` object (display, direction, gap, overflow, contain); here those are the
// LayoutContainer props (display, direction, gap on the spacing scale) plus `contain`, and overflow is a class.
import { LayoutContainer, type LayoutContainerProps } from '@abmex/ui-v2/LayoutContainer';
import { cn } from '../cn';

export interface ChatMainLayoutContainerProps extends LayoutContainerProps {
  /**
   * CSS `contain` value. Pass `none` to turn containment off.
   * @default 'inline-size layout paint'
   */
  contain?: string;
  /**
   * Classes added after the identity class `abmex-ChatMainLayoutContainer` and the default classes.
   * @default 'abmex-ChatMainLayoutContainer'
   */
  className?: string;
}

export function ChatMainLayoutContainer({ contain = 'inline-size layout paint', display = 'block', gap = 'none', className, style, ...props }: ChatMainLayoutContainerProps) {
  return (
    <LayoutContainer
      data-slot="chat-main-layout-container"
      data-layout-container="true"
      data-layout-region="chat-main"
      display={display}
      gap={gap}
      {...props}
      style={{ contain, ...style }}
      className={cn('abmex-ChatMainLayoutContainer layout-container min-h-0 max-h-full max-w-full overflow-hidden', className)}
    />
  );
}
