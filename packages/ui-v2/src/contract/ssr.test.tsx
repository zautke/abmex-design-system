// @vitest-environment jsdom
// CF-25 for every ui-v2 story: the server-rendered HTML hydrates without a
// warning, and the hydrated DOM equals the static HTML before any interaction,
// except for the attributes RAC changes in effects after hydration. Each such
// mutation is declared below with its exact static and hydrated values and a
// reason; a difference no declaration explains fails the story, and a
// declaration no story exercises fails the suite (so stale ones are removed).
import { act } from '@testing-library/react';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './__tests__/anatomy';
import { stories } from './__tests__/stories';

interface Difference {
  /** The hydrated element. */
  element: Element;
  /** Ids present in the static tree, to tell a dangling reference. */
  staticIds: Set<string>;
  attribute: string;
  before: string | null;
  after: string | null;
}

interface Mutation {
  name: string;
  reason: string;
  matches(d: Difference): boolean;
}

const MUTATIONS: Mutation[] = [
  {
    name: 'form-input-title',
    reason: 'react-aria useFormValidation sets title="" on a native input to suppress the browser validation tooltip',
    matches: (d) => d.attribute === 'title' && d.before === null && d.after === '',
  },
  {
    name: 'selected-tab-tabindex',
    reason: 'RAC useSelectableItem gives the selected tab tabIndex 0 once the selection manager has its focused key',
    matches: (d) => d.attribute === 'tabindex' && d.before === '-1' && d.after === '0' && d.element.getAttribute('role') === 'tab',
  },
  {
    name: 'disclosure-panel-size',
    reason: 'RAC DisclosurePanel measures its content in a layout effect and sets --disclosure-panel-width/height',
    matches: (d) =>
      d.attribute === 'style' && d.before === null && /^--disclosure-panel-height: \S+; --disclosure-panel-width: \S+$/.test(d.after ?? ''),
  },
  {
    name: 'disclosure-panel-until-found',
    reason: 'RAC DisclosurePanel switches a closed panel to hidden="until-found" after mount, so find-in-page can open it',
    matches: (d) => d.attribute === 'hidden' && d.before === '' && d.after === 'until-found',
  },
  {
    name: 'textarea-type',
    reason: 'RAC TextField learns after mount that its input is a <textarea> and stops passing type="text"',
    matches: (d) => d.element.tagName === 'TEXTAREA' && d.attribute === 'type' && d.before === 'text' && d.after === null,
  },
  {
    name: 'table-sort-description',
    reason: 'react-aria useDescription appends a shared description node to document.body in an effect and references it',
    matches: (d) => d.attribute === 'aria-describedby' && d.before === '' && /^react-aria-description-\d+$/.test(d.after ?? ''),
  },
  {
    name: 'item-labelledby-without-description',
    reason:
      'react-aria labels a GridList row, Tree item or Tag by its own id plus a useSlotId description id; with no description rendered the slot id resolves to null after mount and the attribute is dropped. Upstream exception, SPEC CF-25 (react-aria 3.54.0 dist/private/gridlist/useGridListItem.mjs:281)',
    matches: (d) => {
      const [self, slot, extra] = (d.before ?? '').split(' ');
      return d.attribute === 'aria-labelledby' && d.after === null && self === d.element.id && !!slot && !d.staticIds.has(slot) && extra === undefined;
    },
  },
  {
    name: 'date-segment-self-label',
    reason:
      'react-aria useDateSegment labels a segment by its own id plus the field label; the server pass names a provisional id that is replaced by the segment id after mount. Upstream exception, SPEC CF-25 (react-aria 3.54.0 dist/private/datepicker/useDateSegment.mjs:311-318)',
    matches: (d) => {
      const [first, ...rest] = (d.before ?? '').split(' ');
      return (
        d.attribute === 'aria-labelledby' && d.element.getAttribute('role') === 'spinbutton' && !d.staticIds.has(first!) && d.after === [d.element.id, ...rest].join(' ')
      );
    },
  },
  {
    name: 'draggable-collection-ids',
    reason:
      'A RAC collection with useDragAndDrop (items carry data-allows-dragging) renders its items again on the client: their ids take a new list id with the same item key, the drag-handle button gets a client id, and the item label drops the unrendered description slot. Observed with RAC 1.23.0 GridList, story ABMEX/UI-v2/Hooks/useDragAndDrop; the item keys and roles are unchanged',
    matches: (d) => {
      const item = d.element.closest('[data-allows-dragging]');
      if (!item) return false;
      const key = (id: string | null) => /^react-aria-_R_\w+_-(.+)$/.exec(id ?? '')?.[1];
      if (d.element === item && d.attribute === 'id') return !!key(d.before) && key(d.before) === key(d.after);
      if (d.element === item && d.attribute === 'aria-labelledby') return d.after === null && (d.before ?? '').split(' ').length === 2;
      return d.element.tagName === 'BUTTON' && d.attribute === 'id' && /^react-aria-_R_\w+_$/.test(d.before ?? '') && /^react-aria-_r_\w+_$/.test(d.after ?? '');
    },
  },
  {
    name: 'overflow-edges',
    reason: 'useOverflowEdges measures its scroll container when it mounts and writes data-overflow-start/-end (x) or -top/-bottom (y) on it',
    matches: (d) => /^data-overflow-(start|end|top|bottom)$/.test(d.attribute) && d.before === null && /^(true|false)$/.test(d.after ?? ''),
  },
  {
    name: 'tab-panel-tab-stop',
    reason:
      'react-aria useTabPanel makes a panel a tab stop only when nothing inside it can take focus, which it can see only once the panel is in the document: the server renders tabindex="0", and a panel that holds a field or a button drops it after mount (react-aria 3.54.0 dist/private/tabs/useTabPanel.mjs)',
    matches: (d) => d.attribute === 'tabindex' && d.before === '0' && d.after === null && d.element.getAttribute('role') === 'tabpanel' && !!d.element.querySelector('input, button, a[href], select, textarea, [tabindex]'),
  },
  {
    name: 'hook-demo-collection-ids',
    reason:
      'A react-aria collection hook demo (useListBox with useDraggableCollection or useDroppableCollection, hook stories ABMEX/UI-v2/Hooks/use*) renders again on the client, and its option ids take a new list id with the same item key',
    matches: (d) => {
      const key = (id: string | null) => /^react-aria-_R_\w+_-(option-.+)$/.exec(id ?? '')?.[1];
      return d.attribute === 'id' && d.element.getAttribute('role') === 'option' && !!key(d.before) && key(d.before) === key(d.after);
    },
  },
  {
    name: 'is-ssr-readout',
    reason: 'useIsSSR is true during the server render and hydration, then false: the ABMEX/UI-v2/Hooks/useIsSSR demo prints that value, so its text changes after hydration by design',
    matches: (d) => d.attribute === '<children>' && /^isSSR: true\b/.test(d.before ?? '') && /^isSSR: false\b/.test(d.after ?? ''),
  },
  {
    name: 'autocomplete-input-controls',
    reason:
      'react-aria useAutocomplete learns the wrapped collection id from the collection after mount and only then points the input aria-controls at it (react-aria 3.54.0 useAutocomplete; hook story ABMEX/UI-v2/Hooks/useAutocomplete)',
    matches: (d) => d.attribute === 'aria-controls' && d.element.tagName === 'INPUT' && d.before === null && d.after !== null,
  },
  {
    name: 'toast-content-shown-after-mount',
    reason:
      'react-aria useToast keeps a toast\'s role="alert" content aria-hidden until a layout effect after mount so NVDA announces it (react-aria 3.54.0 dist/private/toast/useToast.mjs:44-66; hook stories useToast, useToastRegion)',
    matches: (d) => d.attribute === 'aria-hidden' && d.before === 'true' && d.after === null && d.element.getAttribute('role') === 'alert',
  },
  {
    name: 'draggable-table-ids',
    reason:
      'RAC Table with dragAndDropHooks: the server pass names its column headers and cells after the collection document\'s useId, not the table\'s own; the client rebuild names them after the table, so ids and generated keys change while every value keeps its shape. Upstream exception, SPEC CF-25 (react-aria-components 1.23.0 dist/private/Table.mjs; story Table/DropIndicator)',
    matches: (d) => {
      const shape = (value: string | null) => (value ?? '').replace(/react-aria-[_A-Za-z0-9]+/g, '#');
      return (d.attribute === 'id' || d.attribute === 'data-key' || d.attribute === 'aria-labelledby') && !!d.element.closest('table')?.querySelector('[draggable]') && shape(d.before) === shape(d.after);
    },
  },
  {
    name: 'shared-element-entering',
    reason:
      'RAC SharedElement that mounts with no previous instance of its name enters: it sets data-entering in a microtask after mount and removes it on the next animation frame. It is a bare <div> (no role, no data-slot: ui-v2 re-exports it unchanged), which is how the rule tells it from an overlay\'s entering state (react-aria-components 1.23.0 SharedElementTransition; stories ABMEX/UI-v2/SharedElementTransition)',
    matches: (d) =>
      d.attribute === 'data-entering' && d.before === null && d.after === 'true' && d.element.tagName === 'DIV' && !d.element.hasAttribute('role') && !d.element.hasAttribute('data-slot'),
  },
  {
    name: 'mermaid-drawing',
    reason:
      'MermaidDiagram draws on the client: mermaid loads after mount, and the server pass shows the diagram source. When the drawing is ready it takes the place of the source, which stays as the hidden description (story ABMEX/UI-v2/MermaidDiagram)',
    matches: (d) => d.attribute === '<children>' && d.element.getAttribute('data-slot') === 'mermaid-diagram' && d.after === `${d.before}<>` && !!d.element.querySelector('[data-slot="mermaid-diagram-drawing"] svg'),
  },
  {
    name: 'virtualizer-layout',
    reason:
      'RAC Virtualizer lays its collection out on the client, from the measured size of the scroll element. The server pass has no size, so after mount the content box (role="presentation", position: relative) is resized and filled with the visible items, and each item wrapper (role="presentation", contain: size layout style) is moved and resized; nothing else of them changes (react-aria-components 1.23.0 Virtualizer; stories ABMEX/UI-v2/Virtualizer and its layouts)',
    matches: (d) => {
      if (d.element.getAttribute('role') !== 'presentation') return false;
      const style = (d.element as HTMLElement).style;
      const box = style.position === 'relative' && style.pointerEvents === 'auto';
      if (d.attribute === '<children>') return box && d.before === '' && /^(<>)+$/.test(d.after ?? '');
      const fixed = (value: string | null) => (value ?? '').split('; ').filter((declaration) => !/^(height|left|top|width): /.test(declaration)).join('; ');
      return d.attribute === 'style' && (box || style.contain === 'size layout style') && fixed(d.before) === fixed(d.after);
    },
  },
];

/** Counted by the two id rules below, which need both trees. */
const ID_RULES = {
  'dangling-idrefs':
    'RAC useSlotId removes ids from aria-labelledby/aria-describedby when the slot they name (Label, Description, FieldError) is not rendered. Upstream exception, SPEC CF-25 (react-aria 3.54.0 dist/private/utils/useId.mjs:97-117)',
  'regenerated-ids': 'RAC collections rebuild their items on the client, so useId ids and generated keys change; every reference keeps the same structure',
} as const;

const fired = new Map<string, number>();
const fire = (name: string) => fired.set(name, (fired.get(name) ?? 0) + 1);

const IDREFS = new Set(['aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-activedescendant', 'aria-owns', 'aria-details', 'aria-errormessage', 'for', 'headers']);
const GENERATED = /react-aria-[_A-Za-z0-9]+/g;

/** A tree's generated ids, numbered in document order, and the set of ids present. */
function idIndex(root: Element) {
  const order = new Map<string, number>();
  const present = new Set<string>();
  for (const el of root.querySelectorAll('[id], [data-key]')) {
    for (const value of [el.id, el.getAttribute('data-key') ?? '']) {
      if (el.id === value && value) present.add(value);
      for (const token of value.match(GENERATED) ?? []) if (!order.has(token)) order.set(token, order.size);
    }
  }
  return { present, canon: (value: string) => value.replace(GENERATED, (t) => `#${order.get(t) ?? t}`) };
}

type Index = ReturnType<typeof idIndex>;

/** Explains an id-valued difference by the two id rules, or returns false. */
function explainIds(d: Difference, a: Index, b: Index): boolean {
  if (d.attribute !== 'id' && d.attribute !== 'data-key' && !IDREFS.has(d.attribute)) return false;
  const refs = (value: string | null, index: Index) => {
    const all = (value ?? '').split(/\s+/).filter(Boolean);
    const kept = IDREFS.has(d.attribute) ? all.filter((id) => index.present.has(id)) : all;
    return { dropped: all.length - kept.length, raw: kept.join(' '), canon: index.canon(kept.join(' ')) };
  };
  const x = refs(d.before, a);
  const y = refs(d.after, b);
  if (x.canon !== y.canon) return false;
  if (x.dropped || y.dropped) fire('dangling-idrefs');
  if (x.raw !== y.raw) fire('regenerated-ids');
  return true;
}

/** Inline style as its parsed declarations in a fixed order (serialisation order is not content). */
function declarations(el: HTMLElement): string {
  return el.style.cssText.split(';').map((d) => d.trim()).filter(Boolean).sort().join('; ');
}

/** Attribute and text differences between two trees walked in parallel; style compared as parsed CSS. */
function differences(a: Element, b: Element, staticIds: Set<string>, out: Difference[] = []): Difference[] {
  if (a.tagName !== b.tagName) {
    out.push({ element: b, staticIds, attribute: '<tag>', before: a.tagName, after: b.tagName });
    return out;
  }
  for (const attribute of new Set([...a.getAttributeNames(), ...b.getAttributeNames()])) {
    const value = (el: Element) => (attribute === 'style' && el.hasAttribute('style') ? declarations(el as HTMLElement) : el.getAttribute(attribute));
    const before = value(a);
    const after = value(b);
    if (before !== after) out.push({ element: b, staticIds, attribute, before, after });
  }
  // Comment nodes are React's text separators in server HTML, not content.
  const text = (el: Element) =>
    [...el.childNodes].map((n) => (n.nodeType === Node.ELEMENT_NODE ? '<>' : n.nodeType === Node.TEXT_NODE ? n.textContent : '')).join('');
  if (text(a) !== text(b)) out.push({ element: b, staticIds, attribute: '<children>', before: text(a), after: text(b) });
  else for (let i = 0; i < a.children.length; i++) differences(a.children[i]!, b.children[i]!, staticIds, out);
  return out;
}

afterEach(() => {
  document.body.innerHTML = '';
});

/** Server-render a component, hydrate it, and return hydration errors plus the differences no declaration explains. */
async function hydrate(Component: () => ReactNode) {
  const html = renderToString(<Component />);
  const reference = document.createElement('div');
  reference.innerHTML = html;
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.append(container);
  const errors: string[] = [];
  const spy = vi.spyOn(console, 'error').mockImplementation((...args) => { errors.push(String(args[0]).slice(0, 200)); });
  let root!: ReturnType<typeof hydrateRoot>;
  await act(async () => {
    root = hydrateRoot(container, <Component />);
  });
  spy.mockRestore();
  const a = idIndex(reference);
  const b = idIndex(container);
  const unexplained = differences(reference, container, a.present).filter((d) => {
    const rule = MUTATIONS.find((m) => m.matches(d));
    if (rule) fire(rule.name);
    return !rule && !explainIds(d, a, b);
  });
  const result = unexplained.map((d) => `<${d.element.tagName.toLowerCase()} data-slot="${d.element.getAttribute('data-slot') ?? ''}"> ${d.attribute}: ${d.before} → ${d.after}`);
  // Unmount before the next story: a tree left mounted (an overlay's portal, a pending effect) fails a later story's hydration.
  await act(async () => { root.unmount(); });
  container.remove();
  return { errors, unexplained: result };
}

describe('CF-25: server render equals hydrated DOM for every ui-v2 story', () => {
  it('negative: an undeclared attribute set after hydration is reported', async () => {
    function Late() {
      const ref = useRef<HTMLDivElement>(null);
      useLayoutEffect(() => ref.current!.setAttribute('data-late', 'yes'), []);
      return <div ref={ref} data-slot="late" />;
    }
    expect(await hydrate(Late)).toEqual({ errors: [], unexplained: ['<div data-slot="late"> data-late: null → yes'] });
  });

  // CF-25 is a component contract. Hook stories (area `hooks`) are demo harnesses whose readouts
  // may show browser-only state by design (useIsSSR is true on the server, false once hydrated).
  for (const story of stories) {
    it(`${story.title} / ${story.name}`, async () => {
      expect(await hydrate(story.Component as () => ReactNode)).toEqual({ errors: [], unexplained: [] });
    });
  }

  it('every declared post-hydration mutation occurs at least once (no stale declarations)', () => {
    for (const name of [...MUTATIONS.map((m) => m.name), ...Object.keys(ID_RULES)]) expect([name, fired.get(name) ?? 0]).not.toEqual([name, 0]);
  });
});
