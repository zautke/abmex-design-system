/** A string with its escapes, one structural character, or a run of anything else that is not white space (number, literal). */
const TOKEN = /"[^"\\]*(?:\\.[^"\\]*)*"|[{}[\]:,]|[^\s{}[\]:,"]+/g;

/**
 * JSON indented by two spaces, by changing white space only: every token is copied as written, so a 20-digit
 * integer, a duplicate key, `1.0` and an escape all survive. (`JSON.stringify(JSON.parse(text))` rewrites each of
 * them.) Text that is not valid JSON is returned unchanged.
 */
export function formatJson(text: string): string {
  try {
    JSON.parse(text);
  } catch {
    return text;
  }
  const tokens = text.match(TOKEN) ?? [];
  const out: string[] = [];
  let depth = 0;
  const line = () => out.push('\n', '  '.repeat(depth));
  tokens.forEach((token, i) => {
    if (token === '{' || token === '[') {
      out.push(token);
      depth += 1;
      // An empty object or array stays on one line.
      if (tokens[i + 1] !== '}' && tokens[i + 1] !== ']') line();
    } else if (token === '}' || token === ']') {
      depth -= 1;
      if (tokens[i - 1] !== '{' && tokens[i - 1] !== '[') line();
      out.push(token);
    } else {
      out.push(token);
      if (token === ',') line();
      if (token === ':') out.push(' ');
    }
  });
  return out.join('');
}
