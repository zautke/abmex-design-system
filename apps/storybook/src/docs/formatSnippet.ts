// Every Code panel and docs code block shows a snippet formatted like
// hand-written code. Generated JSX arrives multi-line, but a story's own source
// (a render function, a `docs.source.code` string) arrives as written, with
// lines far past any width. Prettier (loaded on first use) formats both; a
// snippet that is a bare object body (`render: …, args: …`) is formatted inside
// parentheses, and anything it cannot parse is shown as written. A function
// prop prints as Storybook's minified no-op (`function xft(){}`); it becomes an
// arrow first.
export async function formatSnippet(code: string): Promise<string> {
  const source = code.replace(/function\s*[\w$]*\s*\(\)\s*\{\s*\}/g, '() => {}');
  const [prettier, babel, estree] = await Promise.all([
    import('prettier/standalone'),
    import('prettier/plugins/babel'),
    import('prettier/plugins/estree'),
  ]);
  const format = (text: string) =>
    prettier.format(text, { parser: 'babel-ts', plugins: [babel, estree], singleQuote: true, printWidth: 80 });
  const hadSemicolon = source.trimEnd().endsWith(';');
  try {
    const out = (await format(source)).trimEnd();
    return hadSemicolon ? out : out.replace(/;$/, '');
  } catch {
    try {
      const out = (await format(`({${source}})`)).trimEnd();
      // `({\n  a: 1,\n});` -> the object's body, one level out.
      return out.replace(/^\(\{\n/, '').replace(/\n\}\);?$/, '').replace(/^ {2}/gm, '').replace(/,$/, '');
    } catch {
      return source;
    }
  }
}
