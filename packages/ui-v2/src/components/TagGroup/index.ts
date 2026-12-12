// CF-32: one entry per component (`@abmex/ui-v2/TagGroup`). CF-05: component and recipe.
export { TagGroup, tagGroupVariants } from './TagGroup';
export type * from './TagGroup';
// RAC's contexts for TagGroup, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { TagGroupContext, TagListContext } from 'react-aria-components/TagGroup';
