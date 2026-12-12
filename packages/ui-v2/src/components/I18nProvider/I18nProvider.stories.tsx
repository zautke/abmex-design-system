import preview from '@abmex/storybook/preview';
import { I18nProvider as I18nProviderDocs } from '../../contract/__tests__/parts/Reexports';
import { Calendar } from '../Calendar/Calendar';
import { NumberField } from '../NumberField/NumberField';
import { I18nProvider } from './index';

// I18nProvider renders no element: the ABMEX components inside it take their locale, numbering
// system and first day of the week from it. It writes no `dir` attribute (see its description).
const meta = preview.meta({
  title: 'ABMEX/UI-v2/I18nProvider',
  component: I18nProviderDocs,
  args: { children: undefined, locale: 'ar-EG' },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'en-GB', 'de-DE', 'fr-FR', 'ja-JP', 'hi-IN-u-nu-deva', 'he-IL', 'ar-EG'] },
    children: { control: false },
  },
  parameters: { docs: { source: { type: 'code' } } },
});

/** Change `locale`: the month and weekday names, the digits, the week's first day and the number format follow. */
export const Default = meta.story({
  render: (args) => (
    <I18nProvider {...args}>
      <div className="flex max-w-80 flex-col gap-3">
        <Calendar aria-label="Appointment date">
          <div className="flex items-center gap-1">
            <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
            <Calendar.Heading />
            <Calendar.Next aria-label="Next month">›</Calendar.Next>
          </div>
          <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
        </Calendar>
        <NumberField aria-label="Amount" defaultValue={1234.5} formatOptions={{ style: 'currency', currency: 'EUR' }}>
          <NumberField.Input />
        </NumberField>
      </div>
    </I18nProvider>
  ),
});

export const German = meta.story({ args: { locale: 'de-DE' }, render: Default.input.render });
