import preview from '@abmex/storybook/preview';
import { Disclosure } from '../Disclosure/Disclosure';
import { DisclosureGroup } from './DisclosureGroup';

const faq = [
  { id: 'billing', q: 'When am I billed?', a: 'On the first day of each period.' },
  { id: 'cancel', q: 'Can I cancel any time?', a: 'Yes. Access lasts until the end of the period.' },
  { id: 'data', q: 'What happens to my data?', a: 'You can export it for 30 days after cancelling.' },
];

const meta = preview.meta({
  title: 'ABMEX/UI-v2/DisclosureGroup',
  component: DisclosureGroup,
  args: { allowsMultipleExpanded: false, isDisabled: false, unstyled: false },
  argTypes: { expandedKeys: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <DisclosureGroup {...args} className="max-w-96">
      {faq.map((item) => (
        <Disclosure key={item.id} id={item.id}>
          <Disclosure.Heading><Disclosure.Trigger>{item.q}<Disclosure.Indicator /></Disclosure.Trigger></Disclosure.Heading>
          <Disclosure.Panel>{item.a}</Disclosure.Panel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  ),
});

export const Default = meta.story({});
export const Multiple = meta.story({ args: { allowsMultipleExpanded: true } });
