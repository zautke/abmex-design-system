// CF-32: one entry per component (`@abmex/ui-v2/ColorSystem`), and the only way to it: the package root does not
// re-export it, so culori and react-colorful load only for a consumer of this subpath.
export { ColorSystem, colorSystemVariants } from './ColorSystem';
export type { ColorSystemOwnProps, ColorSystemProps } from './ColorSystem';
