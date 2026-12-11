import preview from '@abmex/storybook/preview';
import { I18nProvider } from '../../components/I18nProvider';
import { Text } from '../../components/Text';
import { useListFormatter } from '.';

interface UseListFormatterDemoProps extends Pick<Intl.ListFormatOptions, 'type' | 'style'> {
  /** Comma-separated items to join. @default 'Phosphor, CEV, HeroUI' */
  items?: string;
  /** Locale given to I18nProvider around the demo. @default 'en-US' */
  locale?: string;
}

function FormattedList({ items, ...options }: Intl.ListFormatOptions & { items: string[] }) {
  const formatter = useListFormatter(options);
  return <Text as="output" className="font-mono text-sm">{formatter.format(items)}</Text>;
}

/** Calls useListFormatter in the given locale and joins the items. */
function UseListFormatterDemo({ locale = 'en-US', items = '', ...options }: UseListFormatterDemoProps) {
  const list = items.split(',').map((s) => s.trim()).filter(Boolean);
  return <I18nProvider locale={locale}><FormattedList items={list} {...options} /></I18nProvider>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useListFormatter',
  component: UseListFormatterDemo,
  args: { items: 'Phosphor, CEV, HeroUI', locale: 'en-US', type: 'conjunction', style: 'long' },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'en-GB', 'de-DE', 'es-ES', 'ja-JP', 'ar-EG'] },
    type: { control: 'inline-radio', options: ['conjunction', 'disjunction', 'unit'] },
    style: { control: 'inline-radio', options: ['long', 'short', 'narrow'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`useListFormatter` returns a cached `Intl.ListFormat` for the current locale, for joining items with the locale\'s "and", "or" and punctuation. [React Aria: useListFormatter](https://react-aria.adobe.com/useListFormatter)',
      },
    },
  },
});

export const Default = meta.story({});
