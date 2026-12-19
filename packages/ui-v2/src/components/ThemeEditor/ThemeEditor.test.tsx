// @vitest-environment jsdom
// Behaviour ported from the @abmex/ui v1 ThemeEditorPanel tests, on ABMEX components.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { DEFAULT_LCH, DEFAULT_THEME, ThemeEditor, type Theme, type ThemeEditorProps } from './index';
import manifest from './ThemeEditor.manifest.json';

afterEach(cleanup);

const css = `
@theme {
  --color-teal-500: oklch(1 0 0);
  --color-app-bg: var(--color-slate-50);
  --color-chat-bubble-user-bg: var(--color-teal-700);
  --color-chat-bubble-ai-bg: var(--color-white);
  --color-header-bg: var(--color-white);
}
/* theme-editor: heroui-bridge */
:root {
  --radius: 0.5rem;
  --accent: var(--color-teal-700);
  --surface: var(--color-white);
}
`;

const custom: Theme = { id: 'night', name: 'Night', colors: DEFAULT_LCH, overrides: {} };

function renderEditor(overrides: Record<string, string> = {}, extra: Partial<ThemeEditorProps> = {}) {
  const props: ThemeEditorProps = {
    onClose: vi.fn(),
    cssText: css,
    colors: DEFAULT_LCH,
    setColors: vi.fn(),
    overrides,
    setOverrides: vi.fn(),
    handleFamilyChange: vi.fn(),
    handleOverrideChange: vi.fn(),
    themes: [DEFAULT_THEME, custom],
    activeTheme: DEFAULT_THEME,
    setActiveThemeId: vi.fn(),
    saveNewTheme: vi.fn(),
    deleteTheme: vi.fn(),
    renameTheme: vi.fn(),
    ...extra,
  };
  return { ...render(<ThemeEditor {...props} />), props };
}

const groupTriggers = () => [
  ...screen.getByRole('group', { name: 'Semantic variable groups' }).querySelectorAll<HTMLButtonElement>(':scope > [data-slot="disclosure"] > [data-slot="disclosure-heading"] [data-slot="disclosure-trigger"]'),
];

describe('ThemeEditor (compound on ABMEX components; palette engine on its subpath)', () => {
  it('the package root does not re-export it; the subpath ships the palette engine', () => {
    expect(readFileSync(resolve(process.cwd(), 'packages/ui-v2/src/index.ts'), 'utf8')).not.toMatch(/components\/ThemeEditor/);
  });

  it('renders every part with no provider (CF-02, CF-27)', () => {
    const { container } = renderEditor();
    expectAnatomy(container, manifest, { all: true });
    screen.getByRole('heading', { level: 2, name: 'Theme editor' });
  });

  it('groups tokens by prefix, lists the HeroUI bridge as its own group, and never lists palette ramps', () => {
    renderEditor();
    const labels = groupTriggers().map((b) => b.textContent ?? '').join('|');
    expect(labels).toMatch(/App/);
    expect(labels).toMatch(/Chat2/);
    expect(labels).toMatch(/HeroUI bridge3/);
    expect(screen.queryByLabelText('Override --color-teal-500')).toBeNull();
  });

  it('the filter narrows the list and opens the matching groups; no match says so', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.type(screen.getByRole('searchbox', { name: 'Filter variables' }), 'bubble');
    const triggers = groupTriggers();
    expect(triggers).toHaveLength(1);
    expect(triggers[0]!.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByLabelText('Override --color-chat-bubble-user-bg')).toBeTruthy();
    expect(screen.queryByLabelText('Override --accent')).toBeNull();
    await user.clear(screen.getByRole('searchbox', { name: 'Filter variables' }));
    await user.type(screen.getByRole('searchbox', { name: 'Filter variables' }), 'zzz');
    screen.getByText(/No variables match/);
  });

  it('counts overridden tokens per group and routes edits through handleOverrideChange; Clear clears', async () => {
    const user = userEvent.setup();
    const { props } = renderEditor({ '--accent': 'oklch(60% 0.2 30)' });
    screen.getByText(/1 set/);
    fireEvent.change(screen.getByLabelText('Override --accent'), { target: { value: 'oklch(70% 0.1 200)' } });
    expect(props.handleOverrideChange).toHaveBeenCalledWith('--accent', 'oklch(70% 0.1 200)');
    await user.click(screen.getByRole('button', { name: 'Clear --accent', hidden: true }));
    expect(props.handleOverrideChange).toHaveBeenLastCalledWith('--accent', '');
  });

  it('offers the colour picker only for colour-valued variables: --radius is text only', () => {
    renderEditor();
    expect(screen.queryByRole('button', { name: 'Pick color for --radius', hidden: true })).toBeNull();
    screen.getByRole('button', { name: 'Pick color for --accent', hidden: true });
  });

  it('Reset all without onResetAll restores the anchors and clears overrides; with it, makes one write', async () => {
    const user = userEvent.setup();
    const first = renderEditor({ '--accent': 'oklch(60% 0.2 30)' });
    await user.click(screen.getByRole('button', { name: 'Reset all' }));
    expect(first.props.setColors).toHaveBeenCalledWith(DEFAULT_LCH);
    expect(first.props.setOverrides).toHaveBeenCalledWith({});
    cleanup();
    const onResetAll = vi.fn();
    const second = renderEditor({}, { onResetAll });
    await user.click(screen.getByRole('button', { name: 'Reset all' }));
    expect(onResetAll).toHaveBeenCalledOnce();
    expect(second.props.setColors).not.toHaveBeenCalled();
  });

  it('palette: every family is a row with the full picker; a valid colour sets the whole OKLCH anchor; an invalid one stays a draft', () => {
    const { props } = renderEditor();
    for (const family of ['slate', 'teal', 'rose', 'emerald', 'amber']) {
      screen.getByRole('button', { name: `Pick color for ${family}` });
      screen.getByLabelText(`Override ${family}`);
    }
    const teal = screen.getByLabelText('Override teal') as HTMLInputElement;
    fireEvent.change(teal, { target: { value: 'oklch(50%' } });
    expect(props.handleFamilyChange).not.toHaveBeenCalled();
    expect(teal.value).toBe('oklch(50%');
    expect(teal.getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(teal, { target: { value: 'oklch(50% 0.2 300)' } });
    const [family, color] = vi.mocked(props.handleFamilyChange).mock.calls[0]!;
    expect(family).toBe('teal');
    expect(color.l).toBeCloseTo(0.5, 3);
    expect(color.c).toBeCloseTo(0.2, 3);
    expect(color.h).toBeCloseTo(300, 1);
  });

  it('a moved family shows its value and a Clear that restores the anchor', async () => {
    const user = userEvent.setup();
    const { props } = renderEditor({}, { colors: { ...DEFAULT_LCH, rose: { l: 0.6, c: 0.2, h: 10 } } });
    expect((screen.getByLabelText('Override rose') as HTMLInputElement).value).toBe('oklch(60% 0.2 10)');
    await user.click(screen.getByRole('button', { name: 'Clear rose' }));
    expect(props.handleFamilyChange).toHaveBeenCalledWith('rose', DEFAULT_LCH.rose);
  });

  it('each family lists the roles it drives, fill ink included, behind a collapsed disclosure', async () => {
    const user = userEvent.setup();
    renderEditor();
    const row = document.querySelector('[data-color-row="teal"]') as HTMLElement;
    const toggle = within(row).getByRole('button', { name: /^drives \d+ roles$/ });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(toggle);
    const items = within(screen.getByRole('list', { name: 'Roles driven by teal' })).getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual(expect.arrayContaining(['--primary', '--primary-hover', '--primary-soft', '--focus', '--primary-fg']));
    expect(toggle.textContent).toBe(`drives ${items.length} roles`);
  });

  it('the swatch opens ColorSystem in a dialog; a picked colour goes through the row', async () => {
    const user = userEvent.setup();
    const { props } = renderEditor();
    await user.click(screen.getByRole('button', { name: 'Pick color for teal' }));
    const dialog = screen.getByRole('dialog', { name: 'Color picker for teal' });
    within(dialog).getByRole('slider', { name: 'OKLCH Lightness' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(props.handleFamilyChange).toHaveBeenCalledWith('teal', expect.objectContaining({ l: expect.any(Number) }));
  });

  it('themes: the select switches, New asks for a name, the default theme cannot be renamed or deleted', async () => {
    const user = userEvent.setup();
    const { props } = renderEditor();
    expect(screen.getByRole('button', { name: 'Rename theme' })).toHaveProperty('disabled', true);
    expect(screen.getByRole('button', { name: 'Delete theme' })).toHaveProperty('disabled', true);
    await user.click(screen.getByRole('button', { name: /Default/ }));
    await user.click(screen.getByRole('option', { name: 'Night' }));
    expect(props.setActiveThemeId).toHaveBeenCalledWith('night');
    await user.click(screen.getByRole('button', { name: 'New theme' }));
    await user.keyboard('Dusk{Enter}');
    expect(props.saveNewTheme).toHaveBeenCalledWith('Dusk');
    expect(screen.queryByRole('dialog', { name: 'New theme' })).toBeNull();
  });

  it('a custom theme can be renamed (Enter submits) and deleted; Close calls onClose', async () => {
    const user = userEvent.setup();
    const { props } = renderEditor({}, { activeTheme: custom, themeStatus: 'not saved' });
    screen.getByRole('status');
    await user.click(screen.getByRole('button', { name: 'Rename theme' }));
    await user.keyboard('{Control>}a{/Control}Midnight{Enter}');
    expect(props.renameTheme).toHaveBeenCalledWith('night', 'Midnight');
    await user.click(screen.getByRole('button', { name: 'Delete theme' }));
    expect(props.deleteTheme).toHaveBeenCalledWith('night');
    await user.click(screen.getByRole('button', { name: 'Close theme editor' }));
    expect(props.onClose).toHaveBeenCalledOnce();
  });

  it('unstyled drops ABMEX token classes on every part and composed component', () => {
    const { container } = renderEditor({ '--accent': 'oklch(60% 0.2 30)' }, { unstyled: true });
    for (const el of container.querySelectorAll('[data-slot]')) {
      expect([...el.classList].every((cls) => cls.startsWith('abmex-')), el.getAttribute('data-slot')!).toBe(true);
    }
  });
});
