import preview from '@abmex/storybook/preview';
import { I18nProvider } from '../../components/I18nProvider';
import { Text } from '../../components/Text';
import { useNumberFormatter } from '.';

interface UseNumberFormatterDemoProps extends Pick<Intl.NumberFormatOptions, 'style' | 'currency' | 'unit' | 'notation' | 'maximumFractionDigits' | 'signDisplay'> {
  /** The number to format. @default 1234567.891 */
  value?: number;
  /** Locale given to I18nProvider around the demo. @default 'en-US' */
  locale?: string;
}

function FormattedNumber({ value, ...options }: Intl.NumberFormatOptions & { value: number }) {
  const formatter = useNumberFormatter(options);
  return <Text as="output" className="font-mono text-sm">{formatter.format(value)}</Text>;
}

/** Calls useNumberFormatter in the given locale and formats `value`. */
function UseNumberFormatterDemo({ locale = 'en-US', value = 1234567.891, ...options }: UseNumberFormatterDemoProps) {
  return <I18nProvider locale={locale}><FormattedNumber value={value} {...options} /></I18nProvider>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useNumberFormatter',
  component: UseNumberFormatterDemo,
  args: { value: 1234567.891, locale: 'en-US', style: 'currency', currency: 'EUR', unit: 'kilometer', notation: 'standard', maximumFractionDigits: 2, signDisplay: 'auto' },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'de-DE', 'fr-FR', 'hi-IN', 'ja-JP', 'ar-EG'] },
    style: { control: 'inline-radio', options: ['decimal', 'currency', 'percent', 'unit'] },
    currency: { control: 'select', options: ['EUR', 'USD', 'JPY', 'INR'] },
    unit: { control: 'select', options: ['kilometer', 'celsius', 'megabyte', 'liter-per-kilometer'] },
    notation: { control: 'inline-radio', options: ['standard', 'scientific', 'engineering', 'compact'] },
    signDisplay: { control: 'inline-radio', options: ['auto', 'always', 'exceptZero', 'never'] },
    maximumFractionDigits: { control: { type: 'number', min: 0, max: 6 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`useNumberFormatter` returns a cached `Intl.NumberFormat` for the current locale (with polyfills for unit and sign display where browsers lack them). [React Aria: useNumberFormatter](https://react-aria.adobe.com/useNumberFormatter)',
      },
    },
  },
});

export const Default = meta.story({});
