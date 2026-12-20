import { Markdown } from '@storybook/addon-docs/blocks';
import type { AnchorHTMLAttributes } from 'react';

// Repo document file name -> sidebar title of its doc page (see the .mdx files in this folder).
const pages: Record<string, string> = {
  'README.md': 'design-system',
  'ONBOARDING.md': 'onboarding',
  'TERMS.md': 'terms',
  'PRINCIPLES.md': 'principles',
  'GOVERNANCE.md': 'governance',
  'STYLEGUIDE.md': 'styleguide',
  'TOKENS.md': 'tokens',
  'ENFORCEMENT.md': 'enforcement',
  'INTAKE.md': 'intake',
  'base-component-contract-1.0.md': 'base-component-contract',
  'base-library.md': 'base-library',
};

// Links between repo documents point at their doc pages; the manager must navigate, not the preview iframe.
function Link({ href = '', ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const [file, hash = ''] = href.split('#');
  const page = pages[file.split('/').pop() ?? ''];
  if (page) return <a {...rest} href={`/?path=/docs/${page}--docs${hash ? `#${hash}` : ''}`} target="_top" />;
  const external = /^https?:/.test(href);
  return <a {...rest} href={href} target={external ? '_blank' : '_top'} rel={external ? 'noreferrer' : undefined} />;
}

// The docs page is always light; scope the tokens to light so code blocks stay readable in dark mode.
export function GovernanceDoc({ source }: { source: string }) {
  return (
    <div data-mode="light" className="abmex-governance-doc">
      <Markdown options={{ overrides: { a: Link } }}>{source}</Markdown>
    </div>
  );
}
