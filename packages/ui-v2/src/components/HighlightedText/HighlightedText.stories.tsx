import preview from '@abmex/storybook/preview';
import { HighlightedText } from './HighlightedText';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/HighlightedText',
  component: HighlightedText,
  args: {
    value: 'Postgres <b>full-text</b> search marks each <b>match</b> in the headline.',
    startSel: '<b>',
    stopSel: '</b>',
    fallback: 'No headline for this result.',
    unstyled: false,
  },
  argTypes: { value: { control: 'text' }, fallback: { control: 'text' }, className: { control: false }, slotProps: { control: false } },
});

/** A ts_headline string: matches between `<b>` and `</b>` render in a mark, everything else is text. */
export const Default = meta.story({});

/** Other delimiters, for a headline built with `StartSel=[[, StopSel=]]`. */
export const CustomDelimiters = meta.story({ args: { value: 'Search [[results]] with custom [[delimiters]].', startSel: '[[', stopSel: ']]' } });

/** No value: the fallback text shows, unparsed. */
export const Fallback = meta.story({ args: { value: null } });

/** Markup in the value is inert text; only the delimiters create marks. */
export const InertMarkup = meta.story({ args: { value: 'A <script>tag</script> and an <b>unclosed <b>start stay text.' } });
