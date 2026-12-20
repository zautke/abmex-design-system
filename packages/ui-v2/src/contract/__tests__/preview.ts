// The preview ui-v2 story modules get under vitest: the same CSF factory API as
// apps/storybook/.storybook/preview.tsx, without its CSS, decorators or addons.
import { definePreview } from '@storybook/react-vite';

export default definePreview({});
