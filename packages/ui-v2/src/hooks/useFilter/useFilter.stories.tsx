import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text/Text';
import { useFilter } from './index';

const words = ['café', 'CAFE', 'Cafeteria', 'résumé', 'resume', 'Zoë', 'zoe', 'Ångström', 'angstrom', 'naïve', 'Naive'];

type Sensitivity = 'base' | 'accent' | 'case' | 'variant';
type Method = 'startsWith' | 'endsWith' | 'contains';

/** Calls useFilter with the chosen sensitivity and shows which words each method keeps. */
function FilterDemo({ query, sensitivity, method }: { query: string; sensitivity: Sensitivity; method: Method }) {
  const filter = useFilter({ sensitivity });
  const kept = words.filter((word) => filter[method](word, query));
  return (
    <div className="grid max-w-96 gap-2">
      <Text>
        <code className="font-mono">{method}(word, &quot;{query}&quot;)</code> with sensitivity <code className="font-mono">{sensitivity}</code> keeps {kept.length} of {words.length}:
      </Text>
      <ul className="flex flex-wrap gap-1" aria-label="Words">
        {words.map((word) => (
          <li key={word} data-kept={kept.includes(word) || undefined} className="rounded-base border border-border px-2 py-1 text-fg-muted line-through data-kept:border-primary data-kept:bg-primary-soft data-kept:text-primary-soft-fg data-kept:no-underline">
            {word}
          </li>
        ))}
      </ul>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useFilter',
  args: { query: 'cafe', sensitivity: 'base' as Sensitivity, method: 'startsWith' as Method },
  argTypes: {
    sensitivity: { control: 'inline-radio', options: ['base', 'accent', 'case', 'variant'] },
    method: { control: 'inline-radio', options: ['startsWith', 'endsWith', 'contains'] },
  },
  parameters: {
    docs: {
      description: {
        component: `**useFilter** returns locale-aware \`startsWith\`, \`endsWith\` and \`contains\` functions built on \`Intl.Collator\`, so filtering respects the current locale and the options you pass (\`sensitivity\`: \`base\` ignores case and accents, \`accent\` ignores case, \`case\` ignores accents, \`variant\` ignores nothing). Use it to filter a ComboBox, an Autocomplete or a \`useListData\` list.

From React Aria through React Aria Components (\`react-aria-components/Autocomplete\`), re-exported unchanged by \`@abmex/ui-v2\` from this hook's folder; \`@abmex/ui-v2/Autocomplete\` still exports it too. React Aria docs: [useFilter](https://react-aria.adobe.com/useFilter).

\`\`\`tsx
const { contains } = useFilter({ sensitivity: 'base' });
const matches = items.filter((item) => contains(item.name, query));
\`\`\``,
      },
    },
  },
  render: ({ query, sensitivity, method }) => <FilterDemo query={query} sensitivity={sensitivity} method={method} />,
});

export const Default = meta.story({});
