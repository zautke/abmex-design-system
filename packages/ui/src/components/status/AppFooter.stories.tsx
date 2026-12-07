import preview from '@abmex/storybook/preview';
import { AppFooter } from './AppFooter';

const meta = preview.meta({
  title: 'ABMEX/Components/AppFooter',
  component: AppFooter,
  args: { version: '1.0.0' },
  argTypes: { version: { control: 'text' } },
});

export const Default = meta.story({});

export const BranchBuild = meta.story({ args: { version: '0.2.6.40-feature-branch' } });

export const EmptyVersion = meta.story({ args: { version: '' } });
