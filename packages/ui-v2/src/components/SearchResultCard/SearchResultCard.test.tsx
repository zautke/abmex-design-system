// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ORPHAN_PART } from '../../contract/contract';
import { HighlightedText } from '../HighlightedText';
import { ListBox } from '../ListBox';
import * as entry from './index';
import { SearchResultCard } from './index';
import manifest from './SearchResultCard.manifest.json';

afterEach(cleanup);

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

function Card(props: Partial<Parameters<typeof SearchResultCard>[0]>) {
  return (
    <SearchResultCard {...props}>
      <SearchResultCard.Header>
        <SearchResultCard.Marker className="bg-primary" />
        <SearchResultCard.Title>Release notes</SearchResultCard.Title>
        <SearchResultCard.Score explanation="Cosine similarity 0.812">0.81</SearchResultCard.Score>
      </SearchResultCard.Header>
      <SearchResultCard.Snippet>
        <HighlightedText value="the <b>quick</b> fox" />
      </SearchResultCard.Snippet>
      <SearchResultCard.Meta>
        <SearchResultCard.MetaItem term="Author">Ada</SearchResultCard.MetaItem>
      </SearchResultCard.Meta>
    </SearchResultCard>
  );
}

describe('SearchResultCard (compound on StatusDot)', () => {
  it('exports the component and its recipe; parts by dot notation only (CF-05)', () => {
    expect(Object.keys(entry).sort()).toEqual(['SearchResultCard', 'searchResultCardVariants']);
    expect(Object.keys(SearchResultCard).sort()).toEqual(['Header', 'Marker', 'Meta', 'MetaItem', 'Score', 'Snippet', 'Title']);
  });

  it('renders every part with no provider; compact is the default density (CF-02, CF-27)', () => {
    const { container } = render(<Card />);
    expectAnatomy(container, manifest, { all: true });
    const root = slot(container, 'search-result-card');
    expect(root.tagName).toBe('DIV');
    expect(root.dataset.density).toBe('compact');
    expect(root.hasAttribute('data-highlighted')).toBe(false);
    expect(slot(container, 'search-result-card-snippet').classList).toContain('line-clamp-2');
    expect(slot(container, 'search-result-card-title').classList).toContain('truncate');
    expect(slot(container, 'search-result-card-meta').tagName).toBe('DL');
    expect(slot(container, 'search-result-card-meta-term').tagName).toBe('DT');
    expect(slot(container, 'search-result-card-meta-description').tagName).toBe('DD');
    expect(slot(container, 'search-result-card-meta-description').textContent).toBe('Ada');
    expect(container.querySelector('mark')!.textContent).toBe('quick');
  });

  it('verbose reaches the parts through context: boxed root, unclamped snippet (CF-09)', () => {
    const { container } = render(<Card density="verbose" />);
    expect(slot(container, 'search-result-card').dataset.density).toBe('verbose');
    expect(slot(container, 'search-result-card').classList).toContain('rounded-base');
    expect(slot(container, 'search-result-card-snippet').classList).not.toContain('line-clamp-2');
    expect(slot(container, 'search-result-card-title').classList).not.toContain('truncate');
  });

  it('highlighted is mirrored to data-highlighted', () => {
    const { container } = render(<Card highlighted />);
    expect(slot(container, 'search-result-card').getAttribute('data-highlighted')).toBe('true');
  });

  it('Marker is a decorative StatusDot the consumer colours: class, tone or style', () => {
    const { container } = render(
      <SearchResultCard>
        <SearchResultCard.Marker className="bg-primary" />
        <SearchResultCard.Marker tone="success" />
        <SearchResultCard.Marker style={{ backgroundColor: 'var(--chart-2)' }} />
      </SearchResultCard>,
    );
    const [byClass, byTone, byStyle] = [...container.querySelectorAll<HTMLElement>('[data-slot="search-result-card-marker"]')];
    for (const dot of [byClass!, byTone!, byStyle!]) {
      expect(dot.getAttribute('aria-hidden')).toBe('true');
      expect(dot.classList).toContain('abmex-StatusDot');
    }
    expect(byClass!.classList).toContain('bg-primary');
    expect(byClass!.classList).not.toContain('bg-fg-muted');
    expect(byTone!.classList).toContain('bg-success');
    expect(byStyle!.style.backgroundColor).toBe('var(--chart-2)');
  });

  it('Score: the explanation is the hover title and the accessible text; without one, the text is read as is', () => {
    const { container } = render(
      <SearchResultCard>
        <SearchResultCard.Score explanation="Cosine similarity 0.812">0.81</SearchResultCard.Score>
        <SearchResultCard.Score>72%</SearchResultCard.Score>
      </SearchResultCard>,
    );
    const [explained, plain] = [...container.querySelectorAll<HTMLElement>('[data-slot="search-result-card-score"]')];
    expect(explained!.title).toBe('Cosine similarity 0.812');
    expect(explained!.querySelector('[aria-hidden]')!.textContent).toBe('0.81');
    // Hidden by inline styles, never by a class a consumer's stylesheet may lack.
    const hidden = [...explained!.children].find((el) => el.textContent === 'Cosine similarity 0.812') as HTMLElement;
    expect(hidden.className).toBe('');
    expect(hidden.style.position).toBe('absolute');
    expect(hidden.style.clip || hidden.style.clipPath).not.toBe('');
    expect(hidden.style.width).toBe('1px');
    expect(plain!.hasAttribute('title')).toBe(false);
    expect(plain!.textContent).toBe('72%');
  });

  it('className merges last on every part; unstyled drops the defaults everywhere and keeps identity (CF-07)', () => {
    const { container } = render(
      <SearchResultCard unstyled className="r">
        <SearchResultCard.Title className="t">x</SearchResultCard.Title>
        <SearchResultCard.Snippet>y</SearchResultCard.Snippet>
        <SearchResultCard.Marker />
        <SearchResultCard.Meta>
          <SearchResultCard.MetaItem term="a" className="m">b</SearchResultCard.MetaItem>
        </SearchResultCard.Meta>
      </SearchResultCard>,
    );
    expect(slot(container, 'search-result-card').className).toBe('abmex-SearchResultCard r');
    expect(slot(container, 'search-result-card-title').className).toBe('abmex-SearchResultCard-Title t');
    expect(slot(container, 'search-result-card-snippet').className).toBe('abmex-SearchResultCard-Snippet');
    expect(slot(container, 'search-result-card-marker').classList).not.toContain('size-2');
    expect(slot(container, 'search-result-card-meta-item').className).toBe('abmex-SearchResultCard-MetaItem m');
    expect(slot(container, 'search-result-card-meta-term').className).toBe('abmex-SearchResultCard-MetaTerm');
  });

  it('passes DOM props and forwards refs to each part element (CF-12)', () => {
    const refs: Record<string, HTMLElement | null> = {};
    const set = (name: string) => (el: HTMLElement | null) => { refs[name] = el; };
    render(
      <SearchResultCard ref={set('root')} id="card" aria-label="ignored-by-test">
        <SearchResultCard.Header ref={set('header')} />
        <SearchResultCard.Title ref={set('title')} />
        <SearchResultCard.Snippet ref={set('snippet')} />
        <SearchResultCard.Meta ref={set('meta')}>
          <SearchResultCard.MetaItem term="t" ref={set('item')} />
        </SearchResultCard.Meta>
      </SearchResultCard>,
    );
    expect(refs.root!.id).toBe('card');
    expect([refs.header, refs.title, refs.snippet, refs.meta, refs.item].map((el) => el!.dataset.slot)).toEqual([
      'search-result-card-header',
      'search-result-card-title',
      'search-result-card-snippet',
      'search-result-card-meta',
      'search-result-card-meta-item',
    ]);
  });

  it('a part outside the root throws OrphanPartError (CF-15)', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const Part of [SearchResultCard.Header, SearchResultCard.Marker, SearchResultCard.Title, SearchResultCard.Score, SearchResultCard.Snippet, SearchResultCard.Meta]) {
      expect(() => render(<Part />)).toThrow(ORPHAN_PART);
    }
    expect(() => render(<SearchResultCard.MetaItem term="t" />)).toThrow(ORPHAN_PART);
    vi.restoreAllMocks();
  });

  it('inside ListBox.Item: the option is named by its content, holds no control, and passes its focus in as highlighted; arrows, Enter and Tab out', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const items = [{ id: 'a', title: 'Alpha' }, { id: 'b', title: 'Beta' }];
    render(
      <>
        <ListBox aria-label="Results" items={items} onAction={onAction}>
          {(item) => (
            <ListBox.Item id={item.id} textValue={item.title}>
              {({ isFocused }) => (
                <SearchResultCard highlighted={isFocused}>
                  <SearchResultCard.Header>
                    <SearchResultCard.Marker />
                    <SearchResultCard.Title>{item.title}</SearchResultCard.Title>
                  </SearchResultCard.Header>
                </SearchResultCard>
              )}
            </ListBox.Item>
          )}
        </ListBox>
        <button type="button">After</button>
      </>,
    );
    const [alpha, beta] = screen.getAllByRole('option');
    expect(alpha!.querySelectorAll('button, a, input, [tabindex]:not([role="option"])')).toHaveLength(0);
    await user.tab();
    expect(document.activeElement).toBe(alpha);
    expect(alpha!.querySelector('[data-slot="search-result-card"]')!.hasAttribute('data-highlighted')).toBe(true);
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(beta);
    expect(beta!.querySelector('[data-slot="search-result-card"]')!.hasAttribute('data-highlighted')).toBe(true);
    expect(alpha!.querySelector('[data-slot="search-result-card"]')!.hasAttribute('data-highlighted')).toBe(false);
    await user.keyboard('{Enter}');
    expect(onAction).toHaveBeenCalledWith('b');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('server render equals the hydrated DOM (CF-25)', async () => {
    const tree = <Card density="verbose" highlighted />;
    const host = document.createElement('div');
    host.innerHTML = renderToString(tree);
    const html = host.innerHTML;
    document.body.append(host);
    await act(async () => { hydrateRoot(host, tree); });
    expect(host.innerHTML).toBe(html);
    host.remove();
  });
});
