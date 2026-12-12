// Docs pages show code in the ABMEX CodeBlock (@abmex/ui-v2), never in
// Storybook's own highlighter. Registered as `parameters.docs.components` in
// the preview, these replace the Canvas block (story preview plus its "Show
// code"), the Source block, MDX code fences and the fences of the Markdown
// block (component descriptions and the governance doc pages). Inside an
// override, the block it overrides renders Storybook's original
// (`withMdxComponentOverride` in @storybook/addon-docs 11.0.3), so AbmexCanvas
// keeps the story preview and toolbar and drops only Storybook's source panel.
// The Code panel under each story is manager UI and keeps Storybook's
// highlighter (see preview.css for its token reset).
import {
  AnchorMdx,
  Canvas,
  DocsContext,
  HeadersMdx,
  Markdown,
  SourceContext,
  useOf,
  useSourceProps,
  type SourceProps,
} from '@storybook/addon-docs/blocks';
import { isValidElement, useContext, useEffect, useState, type ComponentProps, type HTMLAttributes, type ReactNode } from 'react';
import { Button } from '../../../../packages/ui-v2/src/components/Button';
import { CodeBlock } from '../../../../packages/ui-v2/src/components/CodeBlock';
import { formatSnippet } from './formatSnippet';

/** The snippet, formatted; empty until the formatter has run, so no unformatted frame shows. */
function useFormatted(code: string | undefined): string {
  const [done, setDone] = useState<{ from: string; to: string }>();
  useEffect(() => {
    let live = true;
    if (code) void formatSnippet(code).then((to) => live && setDone({ from: code, to }));
    return () => {
      live = false;
    };
  }, [code]);
  return code && done?.from === code ? done.to : '';
}

/** A story's code in the ABMEX CodeBlock; `sb-unstyled` keeps the docs typography off it. */
function StoryCode({ code, language, error }: { code?: string; language?: string; error?: string }) {
  const value = useFormatted(code);
  if (error) return <p className="sb-unstyled">No code available</p>;
  return (
    <div className="sb-unstyled">
      <CodeBlock value={value} language={language ?? 'jsx'} />
    </div>
  );
}

/** Storybook's Canvas with its source panel replaced: the story, then "Show code" opening the ABMEX CodeBlock. */
export function AbmexCanvas(props: ComponentProps<typeof Canvas>) {
  const docsContext = useContext(DocsContext);
  const sourceContext = useContext(SourceContext);
  const { story } = useOf(props.of || 'story', ['story']);
  const source = useSourceProps({ ...props.source, ...(props.of ? { of: props.of } : {}) }, docsContext, sourceContext);
  const state = props.sourceState ?? story.parameters.docs?.canvas?.sourceState ?? 'hidden';
  const [open, setOpen] = useState(state === 'shown');
  return (
    <>
      <Canvas {...props} sourceState="none" />
      {state !== 'none' && open && <StoryCode code={source.code} language={source.language} error={source.error} />}
      {state !== 'none' && (
        // The docs page is light whatever the toolbar says; the code block follows the toolbar.
        <div data-mode="light" className="sb-unstyled" style={{ display: 'flex', marginBlockEnd: 'calc(var(--spacing) * 6)' }}>
          <Button variant="ghost" size="sm" aria-expanded={open} onPress={() => setOpen(!open)}>
            {open ? 'Hide code' : 'Show code'}
          </Button>
        </div>
      )}
    </>
  );
}

/** Storybook's Source block, shown in the ABMEX CodeBlock. */
export function AbmexSource(props: SourceProps) {
  const docsContext = useContext(DocsContext);
  const sourceContext = useContext(SourceContext);
  const source = useSourceProps(props, docsContext, props.code !== undefined ? { sources: {} } : sourceContext);
  return <StoryCode code={source.code} language={source.language} error={source.error} />;
}

/** The language of a fenced block (`language-x` from MDX, `lang-x` from Markdown), or null for inline code. */
function fenceLanguage(className: unknown, children: ReactNode): string | null {
  const named = typeof className === 'string' ? /(?:^|\s)(?:lang|language)-(\S+)/.exec(className)?.[1] : undefined;
  if (named) return named;
  return typeof children === 'string' && /[\n\r]/.test(children) ? 'text' : null;
}

/** Fence languages Prettier formats (formatSnippet's parser reads JavaScript, TypeScript and JSX). */
const formatted = /^(jsx|tsx|js|ts|javascript|typescript)$/;

/**
 * `code`: a fence becomes the ABMEX CodeBlock; inline code stays `<code>`. A JavaScript or TypeScript fence is
 * formatted like every other snippet (a fence Prettier cannot parse shows as written); other languages show as written.
 */
export function AbmexCode({ className, children, ...rest }: HTMLAttributes<HTMLElement>) {
  const language = fenceLanguage(className, children);
  const text = String(children).replace(/\n$/, '');
  const format = language !== null && formatted.test(language);
  const value = useFormatted(format ? text : undefined);
  if (language === null) return <code className={className} {...rest}>{children}</code>;
  return (
    <span className="sb-unstyled block">
      <CodeBlock value={format ? value : text} language={language} />
    </span>
  );
}

/** `pre`: a fence's `<pre>` steps aside so the CodeBlock is not nested in one. */
export function AbmexPre({ children, ...rest }: HTMLAttributes<HTMLPreElement>) {
  if (isValidElement<{ className?: string; children?: ReactNode }>(children) && fenceLanguage(children.props.className, children.props.children) !== null) return children;
  return <pre {...rest}>{children}</pre>;
}

/**
 * Storybook's Markdown block with fences in the ABMEX CodeBlock. The block
 * replaces its default overrides with any the caller passes, so the caller's
 * map (GovernanceDoc's links) is kept whole and only `code` and `pre` added.
 */
export function AbmexMarkdown(props: ComponentProps<typeof Markdown>) {
  const overrides = props.options?.overrides ?? { a: AnchorMdx, ...HeadersMdx };
  return <Markdown {...props} options={{ ...props.options, overrides: { ...overrides, code: AbmexCode, pre: AbmexPre } }} />;
}

export const docsComponents = {
  Canvas: AbmexCanvas,
  Source: AbmexSource,
  Markdown: AbmexMarkdown,
  code: AbmexCode,
  pre: AbmexPre,
};
