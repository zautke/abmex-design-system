// Docgen for Breadcrumbs' parts (see ./docs.ts).
import { Breadcrumbs, type BreadcrumbsItemProps } from '../../../components/Breadcrumbs/Breadcrumbs';
import type { Part } from './docs';

/**
 * `Breadcrumbs.Item` (RAC Breadcrumb): one step of the trail, holding an ABMEX Link; the last
 * item is the current page. It renders only inside Breadcrumbs.
 */
export const BreadcrumbsItem = Breadcrumbs.Item as Part<BreadcrumbsItemProps, {
  /**
   * Classes added after the identity class `abmex-Breadcrumbs-Item` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Breadcrumbs-Item'
   */
  className?: BreadcrumbsItemProps['className'];
}>;
