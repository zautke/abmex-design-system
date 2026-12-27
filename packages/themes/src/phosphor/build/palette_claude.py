"""Claude palette — the Claude desktop app as an ABMEX theme family.

Every colour is measured from the owner's two screenshots of the app (dark and light,
2026-07-11), converted from their BT.2020 profile to sRGB: fills as the flat value of the
area, text and icons as the core value of the glyph. MEASURED names them all; a colour no role
uses is still published as a Layer 1 identity (EXTRA), so the family carries the whole set.
Build: `python3 build/build.py -f claude`.

Where a measured colour misses the contrast its role needs, the role takes the nearest value of
the same hue that passes (`fitted`), and the measured one stays available as an identity.
The screenshots also hold pure white (titles in dark, menus and the active tab in light). The
org never uses it (owner ruling 2026-12-24): the nearest measured off-white takes its place.

Scoping is the overlay scheme of palette_cev.py: load after phosphor.tokens.css. Fonts are the
org defaults, inherited from phosphor.tokens.css.
"""
from color import hex_to_oklch as lch, wcag
from palette import resolve as _resolve, hexof, fit_L, INTENTS

NAME = 'Claude'
SOURCE = 'Screenshots of the Claude desktop app, dark and light, 2026-07-11; build/palette_claude.py'
THEMES = [{'id': 'dark', 'name': 'Dark (Claude)'}, {'id': 'light', 'name': 'Light (Claude)'}]

MEASURED = {  # hex: (name, where it is in the screenshots)
  'dark': {
    '#141413': ('claude-ink', 'mascot eyes'), '#1f1f1e': ('claude-coal', 'app ground'),
    '#222221': ('claude-soot', 'Beta badge'), '#262626': ('claude-slate', 'sidebar'),
    '#282827': ('claude-graphite', 'session row'), '#2c2c2b': ('claude-basalt', 'prompt field'),
    '#313131': ('claude-iron', 'tab track, hovered row, chips'), '#373121': ('claude-umber', 'permission chip fill'),
    '#373737': ('claude-gunmetal', 'sidebar edge'), '#383836': ('claude-shale', 'menu'),
    '#3c3c3c': ('claude-lead', 'avatar, sidebar divider'), '#3d3d3c': ('claude-flint', 'prompt field edge'),
    '#4c4c49': ('claude-moss', 'idle dot'), '#4c4c4a': ('claude-granite', 'menu edge and separator'),
    '#515151': ('claude-steel', 'selected row'), '#5a5a5a': ('claude-zinc', 'active tab'),
    '#817f77': ('claude-driftwood', 'section label in the sidebar'), '#898781': ('claude-pumice', 'inactive tab, plan name'),
    '#8f8f8f': ('claude-nickel', 'row metadata'), '#949493': ('claude-tin', 'secondary links'),
    '#97958c': ('claude-sandstone', 'placeholder, muted row'), '#bcbcbc': ('claude-silver', 'model name'),
    '#c1c1c1': ('claude-platinum', 'chip label'), '#c3c2b7': ('claude-oat', 'sidebar text'),
    '#d2d2d2': ('claude-mist', 'section heading'), '#f9f9f7': ('claude-milk', 'selected row text'),
    '#da7758': ('claude-clay', 'logo, mascot'),
    '#ffd013': ('claude-sunflower', 'Needs input, permission chip'), '#b697ff': ('claude-wisteria', 'merged branch'),
    '#5aa6f2': ('claude-sky', 'unread dot'), '#ff5c5f': ('claude-coral', 'close button'),
    '#fecc03': ('claude-marigold', 'minimise button'), '#37c75a': ('claude-fern', 'zoom button'),
  },
  'light': {
    '#0a0a0a': ('claude-jet', 'titles'), '#0b0b0b': ('claude-raven', 'active tab, menu text'),
    '#121212': ('claude-onyx', 'selected row text'), '#141413': ('claude-ink', 'mascot eyes'),
    '#232323': ('claude-charcoal', 'section heading'), '#373734': ('claude-bark', 'sidebar text'),
    '#3b3b3a': ('claude-smoke', 'model name'), '#3b3b3b': ('claude-anthracite', 'chip label'),
    '#6b6b6b': ('claude-pewter', 'secondary links'), '#7c7a74': ('claude-stone', 'placeholder, muted row'),
    '#7f7f7f': ('claude-ash', 'row metadata'), '#898781': ('claude-pumice', 'inactive tab, plan name'),
    '#8e8c86': ('claude-pebble', 'idle dot'), '#96948f': ('claude-dune', 'section label in the sidebar'),
    '#d4d2d0': ('claude-shell', 'faint dot'), '#d9d9d9': ('claude-cloud', 'menu edge'),
    '#e2e2e1': ('claude-frost', 'prompt field edge'), '#e5e5e4': ('claude-pearl', 'avatar'),
    '#e6e6e6': ('claude-haze', 'menu separator'), '#e8e8e8': ('claude-fog', 'sidebar edge'),
    '#f1f1f0': ('claude-bone', 'tab track, hovered and selected row'), '#f2f0e6': ('claude-cream', 'permission chip fill'),
    '#f3f3f2': ('claude-linen', 'session row'), '#f4f4f2': ('claude-chalk', 'Beta badge'),
    '#fdfdfc': ('claude-paper', 'app ground, sidebar'), '#fefefe': ('claude-snow', 'prompt field'),
    '#da7758': ('claude-clay', 'logo, mascot'),
    '#998020': ('claude-brass', 'Needs input, permission chip'), '#8f6bd9': ('claude-violet', 'merged branch'),
    '#ff5c5f': ('claude-coral', 'close button'), '#fecc03': ('claude-marigold', 'minimise button'),
    '#37c75a': ('claude-fern', 'zoom button'),
  },
}

def fitted(h, grounds, target, lighter):
    """`h` itself when it reaches `target` on every ground, else the nearest lightness of its hue that does."""
    L, C, H = lch(h)
    if all(wcag(h, g) >= target for g in grounds): return (L, C, H)
    worst = min(grounds, key=lambda g: wcag(h, g))
    return (fit_L(C, H, worst, target, lighter, *((L, 1.0) if lighter else (0.0, L))), C, H)

DARK_HEX = {
  'bg': '#1f1f1e', 'bg-sunken': '#141413', 'surface': '#282827', 'surface-2': '#313131', 'surface-3': '#3c3c3c',
  'overlay': '#383836', 'field': '#2c2c2b', 'border': '#3d3d3c', 'border-strong': '#817f77',
  'fg': '#c3c2b7', 'fg-strong': '#f9f9f7', 'fg-sage': '#c1c1c1', 'fg-muted': '#97958c', 'fg-disabled': '#5a5a5a',
  'folder': '#262626', 'paper': '#313131', 'folder-edge': '#373737', 'page': '#1f1f1e',
  'primary': '#da7758', 'danger': '#ff5c5f', 'success': '#37c75a', 'warning': '#ffd013', 'warning-soft': '#373121',
  'info': '#5aa6f2', 'emphasis': '#b697ff',
}
LIGHT_HEX = {
  'bg': '#fdfdfc', 'bg-sunken': '#f4f4f2', 'surface': '#f3f3f2', 'surface-2': '#f1f1f0', 'surface-3': '#e5e5e4',
  'overlay': '#fefefe', 'field': '#fefefe', 'border': '#e2e2e1', 'border-strong': '#8e8c86',
  'fg': '#373734', 'fg-strong': '#0a0a0a', 'fg-sage': '#3b3b3b', 'fg-muted': '#6b6b6b', 'fg-disabled': '#96948f',
  'folder': '#f1f1f0', 'paper': '#fefefe', 'folder-edge': '#e8e8e8', 'page': '#fdfdfc',
  'primary': '#da7758', 'danger': '#ff5c5f', 'success': '#37c75a', 'warning': '#998020', 'warning-soft': '#f2f0e6',
  'info': '#5aa6f2', 'emphasis': '#8f6bd9',  # no blue in the light screenshot: the dark one's
}
DARK = {k: lch(h) for k, h in DARK_HEX.items()}
LIGHT = {k: lch(h) for k, h in LIGHT_HEX.items()}
# Muted text also sits on the strongest neutral fill (hovered cards, tooltips), so it is fitted to that. The app's own
# selected row, steel, is too light for it: steel stays an identity, for a row whose text is fg-strong.
DARK['fg-muted'] = fitted(DARK_HEX['fg-muted'], [DARK_HEX['surface-3']], 4.6, True)
LIGHT['fg-muted'] = fitted(LIGHT_HEX['fg-muted'], [LIGHT_HEX['surface-3']], 4.6, False)
# Light accents are read as text on the ground, a row and a hovered row; the measured ones are fills and icons.
for role in ('primary', 'danger', 'success', 'info', 'emphasis'):
    LIGHT[role] = fitted(LIGHT_HEX[role], [LIGHT_HEX[g] for g in ('bg', 'surface', 'surface-2')], 4.6, False)
# The shared hover step takes the brass below 4.5:1 with its ink text.
LIGHT['warning-hover'] = (fit_L(*LIGHT['warning'][1:], LIGHT_HEX['fg-strong'], 4.6, True, 0.0, LIGHT['warning'][0]), *LIGHT['warning'][1:])

def resolve():
    """The shared derivation; an accent that already reads as text on every soft ground stays exactly as measured."""
    out = _resolve(DARK, LIGHT)
    for res, spec in out.values():
        for i in INTENTS:
            if all(wcag(res[i], res[g]) >= 4.5 for g in (f'{i}-soft', 'bg', 'surface', 'surface-2')):
                res[f'{i}-soft-fg'] = res[i]; spec[f'{i}-soft-fg'] = spec[i]
        res['link'], res['code-string'] = res['primary-soft-fg'], res['warning-soft-fg']
    return out

_SERIES = ['primary', 'info', 'success', 'warning', 'emphasis']
CHARTS = {'dark': [DARK[k] for k in _SERIES], 'light': [LIGHT[k] for k in _SERIES]}

# What the roles are for in this family, where the shared wording describes Phosphor's colours.
USAGE = {
 'bg': 'App ground: coal (dark) / paper (light). The largest area on screen.',
 'surface': 'Cards, session rows and the inspector: one step off the ground.',
 'surface-2': 'Raised fill: tab track, hovered rows, chips, secondary buttons.',
 'surface-3': 'Strongest neutral fill: highlighted card, tooltip, pressed state, the empty part of a meter.',
 'field': 'Input, textarea and prompt background.',
 'fg': 'Body text: oat (dark) / bark (light), on every ground.',
 'fg-sage': 'Secondary text: chip labels, table cells, chart legends.',
 'folder': 'The strip and frame around folder tabs; in dark also the sidebar.',
 'paper': 'The active folder tab and the pane it opens.',
 'folder-edge': 'Sidebar edge and the dividers between folder tabs. Decorative only.',
 'page': 'Ground the app window sits on.',
}
INTENT_NOTE = {
 'primary': 'Clay (dark) / terracotta (light): the one action colour. Primary buttons, toggles on, progress, keywords.',
 'danger': 'Coral (dark) / crimson (light): destructive actions, invalid fields, failures.',
 'success': 'Fern (dark) / emerald (light): completed, approved, passing.',
 'warning': 'Sunflower (dark) / brass (light): something waits for a person. Always dark text on the fill.',
 'info': 'Sky (dark) / cobalt (light): neutral notices, help, unread.',
 'emphasis': 'Wisteria (dark) / iris (light): branches and merges, emphasis in prose, code comments.',
}

ALPHA = {'dark': {'backdrop': 'rgba(0, 0, 0, 0.6)'}, 'light': {'backdrop': 'rgba(0, 0, 0, 0.32)'}}
SHADOW = {  # the menu's edge and drop shadow, and the prompt field's faint one in light
  'dark': {'shadow-surface': 'none', 'shadow-field': 'none',
           'shadow-overlay': '0 0 0 0.0625rem rgba(249, 249, 247, 0.1), 0 0.5rem 1.5rem rgba(0, 0, 0, 0.35)'},
  'light': {'shadow-surface': 'none', 'shadow-field': '0 0.0625rem 0.125rem rgba(0, 0, 0, 0.05)',
            'shadow-overlay': '0 0 0 0.0625rem rgba(0, 0, 0, 0.12), 0 0.5rem 1.5rem rgba(0, 0, 0, 0.14)'},
}

DARK_SEL = ':root[data-theme="claude"],\n[data-theme="claude"],\n[data-theme="claude"][data-mode="dark"],\n[data-theme="claude"] [data-mode="dark"]'
LIGHT_SEL = '[data-theme="claude"][data-mode="light"],\n[data-theme="claude"] [data-mode="light"]'
SCOPE_NOTE = '''/* Theme scoping
 *   [data-theme="claude"]                     → claude dark (default)
 *   [data-theme="claude"][data-mode="light"]  → claude light; data-mode nests inside a claude scope
 */'''
PREAMBLE = '\n/* Overlay family: load after phosphor.tokens.css (motion, fonts, theme-independent tokens, Tailwind bridge). */'
ROOT_BLOCK = '''/* Non-color tokens (claude overrides; everything else, fonts included, comes from phosphor.tokens.css). */
:root[data-theme="claude"],
[data-theme="claude"] {
  --radius: 0.375rem;
}'''

# Identity layer: measured colours by their names, derived ones named here.
DERIVED = {
  'dark': {
    'fg-muted': 'claude-limestone', 'primary-hover': 'claude-apricot', 'primary-soft': 'claude-mahogany', 'selection': 'claude-mahogany',
    'primary-soft-fg': 'claude-peach', 'link': 'claude-peach', 'danger-hover': 'claude-salmon', 'danger-soft': 'claude-garnet',
    'danger-soft-fg': 'claude-shrimp', 'success-hover': 'claude-mint', 'success-soft': 'claude-forest', 'warning-hover': 'claude-butter',
    'info-hover': 'claude-azure', 'info-soft': 'claude-midnight', 'info-soft-fg': 'claude-cornflower', 'emphasis-hover': 'claude-lilac',
    'emphasis-soft': 'claude-aubergine',
  },
  'light': {
    'fg-muted': 'claude-graystone', 'primary': 'claude-terracotta', 'focus': 'claude-terracotta', 'chart-1': 'claude-terracotta', 'primary-hover': 'claude-brick',
    'primary-soft': 'claude-blush', 'selection': 'claude-blush', 'primary-soft-fg': 'claude-russet', 'link': 'claude-russet',
    'danger': 'claude-crimson', 'danger-hover': 'claude-ruby', 'danger-soft': 'claude-rose', 'danger-soft-fg': 'claude-cherry',
    'success': 'claude-emerald', 'chart-3': 'claude-emerald', 'success-hover': 'claude-pine', 'success-soft': 'claude-sage',
    'success-soft-fg': 'claude-ivy', 'warning-hover': 'claude-olive', 'warning-soft-fg': 'claude-bronze', 'code-string': 'claude-bronze',
    'info': 'claude-cobalt', 'chart-2': 'claude-cobalt', 'info-hover': 'claude-navy', 'info-soft': 'claude-ice', 'info-soft-fg': 'claude-marine',
    'emphasis': 'claude-iris', 'chart-5': 'claude-iris', 'emphasis-hover': 'claude-grape', 'emphasis-soft': 'claude-lavender', 'emphasis-soft-fg': 'claude-plum',
  },
}
NAMES = {h: n for mode in MEASURED.values() for h, (n, _) in mode.items()}
IDENTITY = {th: {role: NAMES.get(h) or DERIVED[th].get(role) for role, h in
                 {**res, **{f'chart-{i}': hexof(c) for i, c in enumerate(CHARTS[th], 1)}}.items()}
            for th, (res, _) in resolve().items()}
_used = {th: set(res.values()) for th, (res, _) in resolve().items()}
EXTRA = {th: {n: h for h, (n, _) in MEASURED[th].items() if h not in _used[th]} for th in MEASURED}
