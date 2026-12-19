import preview from '@abmex/storybook/preview';
import { I18nProvider } from '../../components/I18nProvider';
import { Text } from '../../components/Text/Text';
import { useLocale } from './index';

const sample = new Date(Date.UTC(2026, 11, 10, 12));

/** Calls useLocale and formats a date and a number with what it returns. */
function LocaleReadout() {
  const { locale, direction } = useLocale();
  return (
    <dl dir={direction} className="grid max-w-96 grid-cols-2 gap-x-4 gap-y-1 rounded-base border border-border p-3">
      <dt className="text-fg-muted">locale</dt><dd className="font-mono">{locale}</dd>
      <dt className="text-fg-muted">direction</dt><dd className="font-mono">{direction}</dd>
      <dt className="text-fg-muted">date</dt><dd>{new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' }).format(sample)}</dd>
      <dt className="text-fg-muted">number</dt><dd>{new Intl.NumberFormat(locale).format(1234567.89)}</dd>
    </dl>
  );
}

function LocaleDemo({ locale }: { locale: string }) {
  return (
    <div className="grid gap-2">
      <Text tone="muted" size="sm">I18nProvider sets the locale; the readout inside it calls useLocale.</Text>
      <I18nProvider locale={locale}>
        <LocaleReadout />
      </I18nProvider>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useLocale',
  args: { locale: 'en-US' },
  argTypes: { locale: { control: 'select', options: ['en-US', 'fr-FR', 'de-DE', 'ja-JP', 'ar-EG', 'he-IL'] } },
  parameters: {
    docs: {
      description: {
        component: `**useLocale** returns the current \`locale\` (a BCP 47 tag) and its writing \`direction\` (\`ltr\` or \`rtl\`), from the nearest \`I18nProvider\` or, with none, the browser's language. Use it to format values with \`Intl\` and to set \`dir\` on custom layouts; every ABMEX component already follows it.

From React Aria through React Aria Components (\`react-aria-components/I18nProvider\`), re-exported unchanged by \`@abmex/ui-v2\` from this hook's folder; \`@abmex/ui-v2/I18nProvider\` still exports it too. React Aria docs: [useLocale](https://react-aria.adobe.com/useLocale).

\`\`\`tsx
const { locale, direction } = useLocale();
<div dir={direction}>{new Intl.NumberFormat(locale).format(value)}</div>
\`\`\``,
      },
    },
  },
  render: ({ locale }) => <LocaleDemo locale={locale} />,
});

export const Default = meta.story({});
