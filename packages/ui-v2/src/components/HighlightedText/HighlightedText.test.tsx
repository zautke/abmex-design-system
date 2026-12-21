// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act } from 'react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { HighlightedText } from './index';
import manifest from './HighlightedText.manifest.json';

afterEach(cleanup);

const marks = (container: Element) => [...container.querySelectorAll('mark')].map((m) => m.textContent);

describe('HighlightedText (presentational atom, ts_headline matches as <mark>)', () => {
  it('exports the component and its recipe', () => {
    expect(Object.keys(entry).sort()).toEqual(['HighlightedText', 'highlightedTextVariants']);
  });

  it('renders every part with no provider; matches in <mark>, the rest as text (CF-02, CF-27)', () => {
    const { container } = render(<HighlightedText value="the <b>quick</b> brown <b>fox</b>" />);
    expectAnatomy(container, manifest, { all: true });
    const root = container.querySelector('[data-slot="highlighted-text"]')!;
    expect(root.tagName).toBe('SPAN');
    expect(root.textContent).toBe('the quick brown fox');
    expect(marks(container)).toEqual(['quick', 'fox']);
    expect(container.querySelector('mark')!.classList).toContain('bg-emphasis-soft');
  });

  it('a value with no matches is plain text; no <b> element is ever created', () => {
    const { container } = render(<HighlightedText value="no matches here" />);
    expect(container.textContent).toBe('no matches here');
    expect(container.querySelectorAll('mark, b')).toHaveLength(0);
  });

  it('custom startSel and stopSel', () => {
    const { container } = render(<HighlightedText value="a [[b]] c [[d]]" startSel="[[" stopSel="]]" />);
    expect(marks(container)).toEqual(['b', 'd']);
    expect(container.textContent).toBe('a b c d');
  });

  it('empty delimiters mean no matches (no endless loop)', () => {
    const { container } = render(<HighlightedText value="a <b>b</b>" startSel="" />);
    expect(container.textContent).toBe('a <b>b</b>');
    expect(container.querySelectorAll('mark')).toHaveLength(0);
  });

  it('fallback shows, unparsed, when value is empty, null or missing', () => {
    for (const value of ['', null, undefined]) {
      const { container } = render(<HighlightedText value={value} fallback="plain <b>text</b>" />);
      expect(container.textContent).toBe('plain <b>text</b>');
      expect(container.querySelectorAll('mark')).toHaveLength(0);
      cleanup();
    }
    const { container } = render(<HighlightedText />);
    expect(container.querySelector('[data-slot="highlighted-text"]')!.textContent).toBe('');
  });

  describe('adversarial input renders as inert text', () => {
    it('markup is text: no script, image or other element is created', () => {
      const { container } = render(<HighlightedText value={'<script>alert(1)</script> <img src=x onerror=alert(1)> <b><i>x</i></b>'} />);
      expect(container.querySelectorAll('script, img, i, b')).toHaveLength(0);
      expect(marks(container)).toEqual(['<i>x</i>']);
      expect(container.textContent).toBe('<script>alert(1)</script> <img src=x onerror=alert(1)> <i>x</i>');
    });

    it('a markup match cannot break out of its <mark>', () => {
      const { container } = render(<HighlightedText value={'<b></mark><script>x</script></b>'} />);
      expect(container.querySelectorAll('script')).toHaveLength(0);
      expect(marks(container)).toEqual(['</mark><script>x</script>']);
    });

    it('an unclosed start delimiter is plain text to the end', () => {
      const { container } = render(<HighlightedText value="one <b>two <b>three" />);
      expect(container.querySelectorAll('mark')).toHaveLength(0);
      expect(container.textContent).toBe('one <b>two <b>three');
    });

    it('a nested start delimiter is part of the match; the extra stop delimiter is text', () => {
      const { container } = render(<HighlightedText value="<b>a<b>b</b>c</b>" />);
      expect(marks(container)).toEqual(['a<b>b']);
      expect(container.textContent).toBe('a<b>bc</b>');
    });

    it('a stray stop delimiter and an empty match are text and nothing', () => {
      const { container } = render(<HighlightedText value="x</b> <b></b>y" />);
      expect(container.querySelectorAll('mark')).toHaveLength(0);
      expect(container.textContent).toBe('x</b> y');
    });
  });

  it('className merges last; unstyled drops the defaults and keeps identity; slotProps.mark reaches each mark (CF-07, OD-2)', () => {
    const { container } = render(<HighlightedText value="<b>a</b>" className="mine" unstyled slotProps={{ mark: { className: 'hit', title: 'Match' } }} id="h" />);
    const root = container.querySelector('[data-slot="highlighted-text"]')!;
    expect(root.id).toBe('h');
    expect(root.classList).toContain('mine');
    const mark = container.querySelector('mark')!;
    expect(mark.classList).toContain('abmex-HighlightedText-Mark');
    expect(mark.classList).toContain('hit');
    expect(mark.classList).not.toContain('bg-emphasis-soft');
    expect(mark.getAttribute('title')).toBe('Match');
  });

  it('forwards its ref to the span (CF-12)', () => {
    let el: HTMLSpanElement | null = null;
    render(<HighlightedText value="x" ref={(node) => { el = node; }} />);
    expect(el!.tagName).toBe('SPAN');
  });

  it('server render equals the hydrated DOM (CF-25)', async () => {
    const tree = <HighlightedText value="a <b>b</b> c" />;
    const host = document.createElement('div');
    host.innerHTML = renderToString(tree);
    const html = host.innerHTML;
    document.body.append(host);
    await act(async () => { hydrateRoot(host, tree); });
    expect(host.innerHTML).toBe(html);
    host.remove();
  });
});
