import { definePreview, type Decorator } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonThemes, { withThemeByDataAttribute } from '@storybook/addon-themes';

import './preview.css';
import '../../../packages/ui/src/styles/compiled.css';
import '@abmex/themes/cev/cev.tokens.css';
import '../src/abmex-skin.css';

// Family is the second theme axis: no data-theme means Phosphor, `cev` selects CEV.
// It is written on <html>, the same element the mode toolbar writes data-mode on,
// so portalled overlays (popovers, dialogs, toasts) are themed too.
const withFamily: Decorator = (Story, context) => {
  const root = document.documentElement;
  if (context.globals.family === 'cev') root.setAttribute('data-theme', 'cev');
  else root.removeAttribute('data-theme');
  return <Story />;
};

export default definePreview({
  addons: [addonDocs(), addonThemes(), addonA11y()],
  globalTypes: {
    family: {
      description: 'Theme family',
      toolbar: {
        title: 'Family',
        icon: 'component',
        items: [
          { value: 'phosphor', title: 'Phosphor' },
          { value: 'cev', title: 'CEV' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { family: 'phosphor' },
  decorators: [
    withFamily,
    withThemeByDataAttribute({
      themes: { dark: 'dark', light: 'light' },
      defaultTheme: 'dark',
      attributeName: 'data-mode',
    }),
  ],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i } },
  },
});
