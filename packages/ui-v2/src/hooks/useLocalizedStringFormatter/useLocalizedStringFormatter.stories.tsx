import preview from '@abmex/storybook/preview';
import { I18nProvider } from '../../components/I18nProvider';
import { Text } from '../../components/Text';
import { useLocalizedStringFormatter } from '.';

// React Aria compiles its own strings to functions like these: `plural` picks the
// form by the locale's plural rules. It is protected in the type, public at runtime.
type Plural = { plural(count: number, options: Record<string, string>): string };
const plural = (formatter: unknown, count: number, options: Record<string, string>) => (formatter as Plural).plural(count, options);

const STRINGS = {
  'en-US': { selected: (args: Record<string, unknown> | undefined, f?: unknown) => plural(f, Number(args?.count), { one: '1 file selected', other: `${args?.count} files selected` }) },
  'de-DE': { selected: (args: Record<string, unknown> | undefined, f?: unknown) => plural(f, Number(args?.count), { one: '1 Datei ausgewählt', other: `${args?.count} Dateien ausgewählt` }) },
  'fr-FR': { selected: (args: Record<string, unknown> | undefined, f?: unknown) => plural(f, Number(args?.count), { one: `${args?.count} fichier sélectionné`, other: `${args?.count} fichiers sélectionnés` }) },
};

function Selected({ count }: { count: number }) {
  const formatter = useLocalizedStringFormatter(STRINGS, '@abmex/ui-v2-story');
  return <Text as="output" className="font-mono text-sm">{formatter.format('selected', { count })}</Text>;
}

interface UseLocalizedStringFormatterDemoProps {
  /** Locale given to I18nProvider around the demo; locales without strings fall back to English. @default 'en-US' */
  locale?: string;
  /** The count interpolated and pluralised. @default 1 */
  count?: number;
}

/** Calls useLocalizedStringFormatter with a small string table and formats a pluralised message. */
function UseLocalizedStringFormatterDemo({ locale = 'en-US', count = 1 }: UseLocalizedStringFormatterDemoProps) {
  return <I18nProvider locale={locale}><Selected count={count} /></I18nProvider>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useLocalizedStringFormatter',
  component: UseLocalizedStringFormatterDemo,
  args: { locale: 'en-US', count: 1 },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'de-DE', 'fr-FR', 'ja-JP'] },
    count: { control: { type: 'number', min: 0, max: 100 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`useLocalizedStringFormatter` returns a formatter for a table of strings by locale, with variable interpolation and plural selection, that updates when the locale changes. React Aria has no page of its own for it; locale comes from [I18nProvider](https://react-aria.adobe.com/I18nProvider).',
      },
    },
  },
});

export const Default = meta.story({});
