import preview from '@abmex/storybook/preview';
import { I18nProvider } from '../../components/I18nProvider';
import { Text } from '../../components/Text';
import { useCollator } from '.';

interface UseCollatorDemoProps extends Pick<Intl.CollatorOptions, 'sensitivity' | 'numeric' | 'caseFirst'> {
  /** Locale given to I18nProvider around the demo. @default 'en-US' */
  locale?: string;
}

const WORDS = ['résumé', 'Resume', 'resume', 'item10', 'item2', 'Zebra', 'apple', 'Äpfel'];

function SortedWords(options: Intl.CollatorOptions) {
  const collator = useCollator(options);
  const sorted = [...WORDS].sort(collator.compare);
  return (
    <div className="flex flex-col items-start gap-2">
      <ol className="flex flex-wrap gap-2 font-mono text-sm">{sorted.map((w) => <li key={w} className="rounded-base bg-surface-2 px-2 py-1 text-fg">{w}</li>)}</ol>
      <Text as="output" tone="muted" className="font-mono text-sm">"resume" equals "résumé": {String(collator.compare('resume', 'résumé') === 0)}</Text>
    </div>
  );
}

/** Calls useCollator in the given locale and sorts a fixed word list with it. */
function UseCollatorDemo({ locale = 'en-US', ...options }: UseCollatorDemoProps) {
  return <I18nProvider locale={locale}><SortedWords {...options} /></I18nProvider>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useCollator',
  component: UseCollatorDemo,
  args: { locale: 'en-US', sensitivity: 'variant', numeric: false, caseFirst: 'false' },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'de-DE', 'sv-SE', 'fr-FR'] },
    sensitivity: { control: 'inline-radio', options: ['base', 'accent', 'case', 'variant'] },
    caseFirst: { control: 'inline-radio', options: ['upper', 'lower', 'false'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`useCollator` returns a cached `Intl.Collator` for the current locale, for locale-aware sorting and comparing of strings. [React Aria: useCollator](https://react-aria.adobe.com/useCollator)',
      },
    },
  },
});

export const Default = meta.story({});
