import preview from '@abmex/storybook/preview';
import { I18nProvider } from '../../components/I18nProvider';
import { Text } from '../../components/Text';
import { useDateFormatter, type DateFormatterOptions } from '.';

interface UseDateFormatterDemoProps extends Pick<DateFormatterOptions, 'dateStyle' | 'timeStyle' | 'timeZone' | 'hour12' | 'calendar'> {
  /** Locale given to I18nProvider around the demo. @default 'en-US' */
  locale?: string;
}

// A fixed instant, so the output depends only on the options and the locale.
const INSTANT = new Date(Date.UTC(2026, 11, 10, 15, 30));

function FormattedDate(options: DateFormatterOptions) {
  const formatter = useDateFormatter(options);
  return <Text as="output" className="font-mono text-sm">{formatter.format(INSTANT)}</Text>;
}

/** Calls useDateFormatter in the given locale and formats 2026-12-10 15:30 UTC. */
function UseDateFormatterDemo({ locale = 'en-US', ...options }: UseDateFormatterDemoProps) {
  return <I18nProvider locale={locale}><FormattedDate {...options} /></I18nProvider>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useDateFormatter',
  component: UseDateFormatterDemo,
  args: { locale: 'en-US', dateStyle: 'full', timeStyle: 'short', timeZone: 'UTC', hour12: undefined, calendar: undefined },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'en-GB', 'de-DE', 'ja-JP', 'ar-EG', 'he-IL'] },
    dateStyle: { control: 'inline-radio', options: ['full', 'long', 'medium', 'short'] },
    timeStyle: { control: 'inline-radio', options: ['full', 'long', 'medium', 'short'] },
    timeZone: { control: 'select', options: ['UTC', 'America/New_York', 'Europe/Berlin', 'Asia/Tokyo'] },
    calendar: { control: 'select', options: [undefined, 'gregory', 'japanese', 'islamic', 'hebrew', 'buddhist'] },
    hour12: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`useDateFormatter` returns a cached `DateFormatter` (an `Intl.DateTimeFormat` wrapper) for the current locale; change the locale, styles, time zone or calendar to see the same instant formatted. [React Aria: useDateFormatter](https://react-aria.adobe.com/useDateFormatter)',
      },
    },
  },
});

export const Default = meta.story({});
