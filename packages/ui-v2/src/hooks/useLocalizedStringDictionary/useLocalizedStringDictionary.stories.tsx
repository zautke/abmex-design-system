import preview from '@abmex/storybook/preview';
import { I18nProvider, useLocale } from '../../components/I18nProvider';
import { Text } from '../../components/Text';
import { useLocalizedStringDictionary } from '.';

const STRINGS = {
  'en-US': { close: 'Close', search: 'Search' },
  'de-DE': { close: 'Schließen', search: 'Suchen' },
  'ja-JP': { close: '閉じる', search: '検索' },
};

function Lookup({ stringKey }: { stringKey: 'close' | 'search' }) {
  const dictionary = useLocalizedStringDictionary(STRINGS, '@abmex/ui-v2-story');
  const { locale } = useLocale();
  return <Text as="output" className="font-mono text-sm">{locale}: {dictionary.getStringForLocale(stringKey, locale)}</Text>;
}

interface UseLocalizedStringDictionaryDemoProps {
  /** Locale given to I18nProvider around the demo; others fall back to the closest language or English. @default 'en-US' */
  locale?: string;
  /** Key to look up. @default 'close' */
  stringKey?: 'close' | 'search';
}

/** Calls useLocalizedStringDictionary with a small string table and looks one key up in the current locale. */
function UseLocalizedStringDictionaryDemo({ locale = 'en-US', stringKey = 'close' }: UseLocalizedStringDictionaryDemoProps) {
  return <I18nProvider locale={locale}><Lookup stringKey={stringKey} /></I18nProvider>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useLocalizedStringDictionary',
  component: UseLocalizedStringDictionaryDemo,
  args: { locale: 'en-US', stringKey: 'close' },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'de-DE', 'ja-JP', 'de-AT', 'fr-FR'] },
    stringKey: { control: 'inline-radio', options: ['close', 'search'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`useLocalizedStringDictionary` returns a cached dictionary for a table of strings by locale; `getStringForLocale` resolves a key with language fallback. It is the lower-level half of useLocalizedStringFormatter. React Aria has no page of its own for it; locale comes from [I18nProvider](https://react-aria.adobe.com/I18nProvider).',
      },
    },
  },
});

export const Default = meta.story({});
