// CF-32: `@abmex/ui-v2/I18nProvider`. RAC's I18nProvider renders no element: it
// sets locale and direction for every ABMEX component inside it (contract
// section 13), so it is re-exported unchanged with isRTL. RAC's useLocale lives
// in hooks/useLocale and stays on this entry for compatibility (principle 9).
export { I18nProvider, isRTL } from 'react-aria-components/I18nProvider';
export type { I18nProviderProps, Locale } from 'react-aria-components/I18nProvider';
export { useLocale } from '../../hooks/useLocale';
