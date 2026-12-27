// CF-32: one entry per component (`@abmex/ui-v2/MermaidDiagram`), and the only way to it: the package root does not
// re-export it. `mermaid` is an optional peer dependency, imported when a diagram first renders.
export { MermaidDiagram, mermaidDiagramVariants } from './MermaidDiagram';
export type { MermaidDiagramOwnProps, MermaidDiagramProps } from './MermaidDiagram';
