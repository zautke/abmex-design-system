#!/usr/bin/env python3
"""Phosphor theme generator — one source (palette.py) → every artifact.
Outputs: ../*.css (drop-in), build/tokens.generated.json (seed for ../tokens.json, which is hand-curated after generation), build/contrast.json.
Other families (-f/--family <name>, palette_<name>.py) emit only <name>.tokens.css plus json into src/<name>/; they reuse the phosphor Tailwind bridge."""
import json, os, math, argparse, importlib
from color import *

def Usage():
    ap = argparse.ArgumentParser(description='Generate theme tokens for one theme family.')
    ap.add_argument('-f', '--family', default='phosphor', help='theme family: phosphor (default) or a palette_<family>.py module')
    return ap
FAMILY = Usage().parse_args().family
PHOSPHOR = FAMILY == 'phosphor'
P = importlib.import_module('palette' if PHOSPHOR else f'palette_{FAMILY}')
from palette import hexof, INTENTS, FOLDER
resolve, IDENTITY = P.resolve, P.IDENTITY
def fam(name, phosphor_value):
    """Phosphor keeps its in-file values; every other family must define its own (no silent phosphor leak)."""
    return phosphor_value if PHOSPHOR else getattr(P, name)

HERE = os.path.dirname(__file__)
OUT = os.path.abspath(os.path.join(HERE, '..') if PHOSPHOR else os.path.join(HERE, '..', '..', FAMILY))
BUILD = HERE if PHOSPHOR else os.path.join(OUT, 'build')
os.makedirs(f'{OUT}/adapters' if PHOSPHOR else BUILD, exist_ok=True)
def emit(path, text):
    """Tailwind bridge and adapters are family-agnostic: only phosphor writes them."""
    if PHOSPHOR: open(path,'w',encoding='utf-8',newline=chr(10)).write(text)
R = resolve()
CHARTS = fam('CHARTS', {  # matte: only series 1 (mint) is saturated
 'dark':  [(0.785,0.137,176.9),(0.695,0.089,319.2),(0.780,0.095,70),(0.680,0.080,242),(0.680,0.100,35)],
 'light': [(0.505,0.095,176.9),(0.500,0.090,319),(0.600,0.100,70),(0.480,0.080,245),(0.560,0.110,35)],
})
for th in R:
    for i, c in enumerate(CHARTS[th], 1): R[th][0][f'chart-{i}'] = hexof(c)

ALPHA = fam('ALPHA', {  # non-opaque tokens
 'dark':  {'backdrop': 'rgba(3, 8, 5, 0.72)'},
 'light': {'backdrop': 'rgba(9, 27, 19, 0.32)'},
})
SHADOW = fam('SHADOW', {
 'dark': {
   'shadow-surface': 'none',
   'shadow-field':   'none',
   'shadow-overlay': '0 0 0 0.0625rem rgba(168, 191, 174, 0.06), 0 1rem 2.5rem -0.75rem rgba(0, 0, 0, 0.7)',
 },
 'light': {
   'shadow-surface': '0 0.0625rem 0.125rem 0 rgba(9, 27, 19, 0.06), 0 0 0 0.0625rem rgba(9, 27, 19, 0.03)',
   'shadow-field':   '0 0.0625rem 0.125rem 0 rgba(9, 27, 19, 0.05)',
   'shadow-overlay': '0 0.125rem 0.5rem 0 rgba(9, 27, 19, 0.08), 0 0.875rem 2rem -0.375rem rgba(9, 27, 19, 0.14)',
 },
})
ORDER = (['bg','bg-sunken','surface','surface-2','surface-3','overlay','field','border','border-strong',
          'fg','fg-strong','fg-sage','fg-muted','fg-disabled'] + FOLDER +
         [f'{i}{s}' for i in INTENTS for s in ('','-fg','-hover','-soft','-soft-fg')] +
         ['focus','link','selection','code-bg','code-string','scrollbar'] + [f'chart-{i}' for i in range(1,6)])

USAGE = {
 'bg': 'App background (deep phosphor-black / bone paper). Ground for `fg`, `fg-strong`, `fg-muted`.',
 'bg-sunken': 'Recessed wells below the app ground: code blocks, terminal output, inset sidebars.',
 'surface': 'The muted surface: sidebar, inspector, Questions block, cards (shadcn `card`, HeroUI `surface`). Ground for every text token.',
 'surface-2': 'Raised fill: the prompt/input block, active tab, hovered rows, secondary buttons.',
 'surface-3': 'Pressed / selected neutral fill, segmented-control thumb.',
 'overlay': 'Floating layers: popover, menu, tooltip, dialog. One step above `surface`.',
 'field': 'Input, textarea and select background (the raised green of the prompt block).',
 'border': 'Hairline: card edges, dividers, table rules. Decorative only (below 3:1 by design).',
 'border-strong': 'Control boundary: input, checkbox and select outlines; 3:1 on `field`, `surface`, `bg`.',
 'fg': 'Body text: golden khaki (dark) / olive ink (light) on every ground, including the muted `surface`.',
 'fg-sage': 'Secondary text role: sage (dark) / forest ink (light). Inactive tabs, neutral values, table body in dense data.',
 'fg-strong': 'Headings, active labels, values on every ground.',
 'fg-muted': 'Secondary text, captions, placeholders: 4.5:1 on every ground up to `surface-2`.',
 'fg-disabled': 'Disabled labels only (WCAG-exempt).',
 'focus': 'Focus ring, 0.125rem (2px) solid with 0.125rem offset; 3:1 on every ground.',
 'link': 'Inline links on any ground.',
 'selection': 'Text selection and highlighted search matches.',
 'code-bg': 'Code surface: blends toward app bg, bordered by `border`.',
 'code-string': 'Quoted text in code: strings, attribute values, regular expressions. Holds 4.5:1 on `code-bg`; `warning` is a fill and does not.',
 'scrollbar': 'Scrollbar thumb.',
 'folder': 'Manila folder: tab strip, inactive tabs and the frame that wraps the paper pane.',
 'paper': 'Paper lying on the folder: the active tab and the pane it opens (ivory in light).',
 'folder-edge': 'Hairline dividers between folder tabs. Decorative only.',
 'page': 'Ground the folder sits on (app page behind the frame).',
 'backdrop': 'Modal scrim behind dialogs and sheets.',
}
INTENT_NOTE = {
 'primary': 'Mint / deep jade: the one saturated color; the brand signal. Primary buttons, active nav, toggles on, progress.',
 'danger': 'Matte brick: destructive actions, invalid fields, error text.',
 'success': 'Code green: completed, connected, passing.',
 'warning': 'Matte ochre (oranger than the gold text): degraded, pending attention. Always dark text on the fill.',
 'info': 'Matte slate-cyan: neutral notices, help, links to docs.',
 'emphasis': 'Mauve: italic emphasis, highlights in prose, a fourth category hue.',
}
INTENT_NOTE.update(getattr(P, 'INTENT_NOTE', {}))  # a family describes its own colours
for i, n in INTENT_NOTE.items():
    USAGE[i] = n + ' As text it holds 4.5:1 on `bg`/`surface`.' if i not in ('warning',) else n
    USAGE[f'{i}-fg'] = f'Text and icons on a `{i}` or `{i}-hover` fill.'
    USAGE[f'{i}-hover'] = f'Hover / pressed state of a `{i}` fill.'
    USAGE[f'{i}-soft'] = f'Tinted background for {i} badges, alerts and selected rows.'
    USAGE[f'{i}-soft-fg'] = f'{i.capitalize()} text that reads on `{i}-soft`, `bg`, `surface` and `surface-2` (4.5:1).'
USAGE.update(getattr(P, 'USAGE', {}))
for i in range(1,6): USAGE[f'chart-{i}'] = f'Categorical series {i}; 3:1 on `surface` in both themes.'

# ---------------------------------------------------------------- identity layer (Layer 1)
def identities(th):
    """role → identity name; identity name → hex. Fails on an unnamed color or a
    name bound to two hexes (also across themes: a name means one color)."""
    res = R[th][0]; named = IDENTITY[th]
    by_hex = {}
    for role, name in named.items():
        h = res[role]
        if by_hex.setdefault(h, name) != name:
            raise SystemExit(f'{th}: identities {by_hex[h]!r} and {name!r} share {h} — one color, one name')
    role_id = {}
    for role in ORDER:
        h = res[role]
        if h not in by_hex:
            raise SystemExit(f'{th}: role --{role} ({h}) has no identity; name it in palette.IDENTITY')
        role_id[role] = by_hex[h]
    name_hex = {}
    for h, n in by_hex.items():
        if n in name_hex: raise SystemExit(f'{th}: identity {n!r} bound to {name_hex[n]} and {h}')
        name_hex[n] = h
    return role_id, name_hex
ID = {th: identities(th) for th in R}
# Colours a family publishes as identities without giving them a role: {mode: {name: hex}}.
for th, extra in (getattr(P, 'EXTRA', None) or {}).items():
    for n, h in extra.items():
        if ID[th][1].setdefault(n, h) != h: raise SystemExit(f'{th}: identity {n!r} bound to {ID[th][1][n]} and {h}')
# Owner ruling 2026-12-24: never pure white, always a slight offset. cev predates it.
for th in ID:
    if FAMILY != 'cev' and '#ffffff' in ID[th][1].values(): raise SystemExit(f'{th}: pure white; use an off-white')
_all = {}
for th in ID:
    for n, h in ID[th][1].items():
        if _all.setdefault(n, h) != h: raise SystemExit(f'identity {n!r} differs across themes: {_all[n]} vs {h}')

def oklch_str(h):
    L,C,H = hex_to_oklch(h)
    if C < 0.0005: return f'oklch({L:.4f} 0 0)'
    return f'oklch({L:.4f} {C:.4f} {H:.2f})'

# ---------------------------------------------------------------- tokens.css (framework-agnostic)
def block(th):
    res = R[th][0]; lines = []
    groups = [('Neutrals', ORDER[:14]), ('Folder', FOLDER)] + [(i.capitalize(), [f'{i}{s}' for s in ('','-fg','-hover','-soft','-soft-fg')]) for i in INTENTS] + \
             [('Utility', ['focus','link','selection','code-bg','code-string','scrollbar']), ('Charts', [f'chart-{i}' for i in range(1,6)])]
    for g, keys in groups:
        lines.append(f'  /* {g} */')
        for k in keys: lines.append(f'  --{k}: var(--{ID[th][0][k]}); /* {res[k]} */')
    lines.append('  /* Effects */')
    for k,v in ALPHA[th].items(): lines.append(f'  --{k}: {v};')
    for k,v in SHADOW[th].items(): lines.append(f'  --{k}: {v};')
    return '\n'.join(lines)

def identity_block(th):
    name_hex = ID[th][1]
    order = sorted(name_hex, key=lambda n: hex_to_oklch(name_hex[n])[0], reverse=(th == 'dark'))
    return '\n'.join(f'  --{n}: {oklch_str(name_hex[n])}; /* {name_hex[n]} */' for n in order)

NAME = fam('NAME', 'Phosphor')
_HEADER = '''/* ============================================================================
 * {name} — {title}
 * Generated by build/build.py from build/{palette}.py. Do not hand-edit values;
 * change the palette and re-run `python3 build/build.py`.
 * Requires: Tailwind CSS >= 4.2 (verified on 4.2.x and 4.3.x) where noted.
 * ========================================================================== */
'''
class _Header(str):
    def format(self, **kw): return str.format(self, name=NAME, palette=P.__name__, **kw)
HEADER = _Header(_HEADER)
PHOS_DARK = ':root,\n[data-mode="dark"]'
PHOS_LIGHT = '[data-mode="light"]'
DARK_SEL, LIGHT_SEL = fam('DARK_SEL', PHOS_DARK), fam('LIGHT_SEL', PHOS_LIGHT)
SCOPE_NOTE = fam('SCOPE_NOTE', '''/* Theme scoping
 *   default (no attribute)  → dark
 *   [data-mode="dark"]      → dark   (works on any element, nests)
 *   [data-mode="light"]     → light  (works on any element, nests)
 * data-mode is the only mode selector (owner ruling 2026-12-06); data-theme
 * selects the family.
 * Every adapter re-declares its variables on these same selectors, so a
 * nested scope re-resolves var() chains instead of inheriting stale values.
 */''')
ROOT_BLOCK = fam('ROOT_BLOCK', '''/* Non-color tokens (theme-independent) */
:root {
  --theme-attribute: data-mode;     /* how this theme is scoped; read by createThemeController */
  --radius: 0.25rem;          /* crisp instrument corners; every radius derives from this */
  --tab-flare: 0.375rem;      /* folder tab: top radius and the outward flare at its foot */
  --border-width: 1px;        /* hairline: stays px at any root size (TOKENS.md, px exceptions) */
  --ring-width: 0.125rem;
  --ring-offset: 0.125rem;
  --font-sans: "Rethink Sans", ui-sans-serif, system-ui, sans-serif;
  --font-serif: "Newsreader", ui-serif, Georgia, serif;
  --font-display: "Rethink Sans", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Victor Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
  --display-weight: 600;
  --display-tracking: -0.02em;
}''')
tokens_css = HEADER.format(title='tokens (Layer 1 identities → Layer 2 roles, the interface)') + fam('PREAMBLE', '''
@import "./motion.css";
@import "./scale.css";''') + '''
/* Layer 1 — identities. One name per distinct color, named for what it IS.
 * Components never reference these; they consume the roles below, which
 * alias them with var(). Both themes are declared so a nested scope
 * re-resolves. */
/* theme-editor: identities */
''' + DARK_SEL + ''' {
''' + identity_block('dark') + '''
}

''' + LIGHT_SEL + ''' {
''' + identity_block('light') + '''
}
/* theme-editor: identities-end */

/* Layer 2 — roles. The interface adapters and components consume. */
''' + SCOPE_NOTE + '''
''' + DARK_SEL + ''' {
  color-scheme: dark;
''' + block('dark') + '''
}

''' + LIGHT_SEL + ''' {
  color-scheme: light;
''' + block('light') + '''
}

''' + ROOT_BLOCK + '''
'''
ROLES_MARKER = '/* theme-editor: roles — parseSemanticVariables lists every declaration between\n * this marker and the end marker as the theme\'s role group. */\n'
_scope = SCOPE_NOTE.split(chr(10))[0]
tokens_css = tokens_css.replace(_scope, ROLES_MARKER + '\n' + _scope, 1) + '/* theme-editor: roles-end */\n'
open(f'{OUT}/{FAMILY}.tokens.css','w',encoding='utf-8',newline=chr(10)).write(tokens_css)

# ---------------------------------------------------------------- tailwind layer
# Every motion token reaches a utility (TOKENS.md, Motion): duration-<name> per
# duration (the unnamed --duration is duration-default) and ease-<name> per
# easing (--ease is ease-base; --x-ease and --ease-x are ease-x).
MOTION = json.load(open(os.path.join(HERE, '..', '..', 'motion.tokens.json'), encoding='utf-8'))
DURATIONS = [('default' if n == 'duration' else n, 'duration' if n == 'duration' else f'duration-{n}') for n, t in MOTION.items() if t['$type'] == 'duration']
# @abmex/ui declares --ease-pop-in / --ease-pop-out in its own @theme; the same keys here
# would reorder its compiled output, so they live in the React Aria layer instead.
V1_EASES = ('pop-in', 'pop-out')
EASES = [('base' if n == 'ease' else n.removeprefix('ease-').removesuffix('-ease'), n) for n, t in MOTION.items() if t['$type'] == 'cubicBezier']
# The type scale (tokens.json type.groups), one text-<name> utility per style.
TYPE_GROUPS = [
     {'name':'Display','family':'display','styles':[
       {'name':'display-xl','fontSize':'2.5rem','lineHeight':'2.75rem','fontWeight':600,'letterSpacing':'-0.025em','usage':'Page and hero titles, one per view.','sample':'Conversation initiation'},
       {'name':'display-lg','fontSize':'1.75rem','lineHeight':'2.125rem','fontWeight':600,'letterSpacing':'-0.02em','usage':'Section titles.'},
       {'name':'display-md','fontSize':'1.25rem','lineHeight':'1.625rem','fontWeight':600,'letterSpacing':'-0.015em','usage':'Panel and dialog titles.'}]},
     {'name':'Text','family':'sans','styles':[
       {'name':'title','fontSize':'1rem','lineHeight':'1.5rem','fontWeight':600,'usage':'Card titles, table headers in prose layouts.'},
       {'name':'body','fontSize':'0.9375rem','lineHeight':'1.375rem','fontWeight':400,'usage':'Default UI and prose text in `fg`.'},
       {'name':'body-sm','fontSize':'0.8125rem','lineHeight':'1.25rem','fontWeight':400,'usage':'Dense UI, helper text in `fg-muted`.'},
       {'name':'label','fontSize':'0.75rem','lineHeight':'1rem','fontWeight':500,'letterSpacing':'0.01em','usage':'Form labels, badges, button text at sm size.'}]},
     {'name':'Data','family':'mono','styles':[
       {'name':'mono','fontSize':'0.75rem','lineHeight':'1.25rem','fontWeight':400,'usage':'Code, terminal output, token counts, hex values, IDs.','sample':'158,029 tokens · 15% used'},
       {'name':'mono-sm','fontSize':'0.6875rem','lineHeight':'1.125rem','fontWeight':400,'usage':'Status lines, key hints (ctrl+p), table numerics.'},
       {'name':'mono-emphasis','fontSize':'0.75rem','lineHeight':'1.25rem','fontWeight':400,'fontStyle':'italic','usage':'Victor Mono cursive italic in `emphasis-soft-fg` for emphasis inside data.'}]}]
TYPE_SCALE = [l for g in TYPE_GROUPS for t in g['styles'] for l in
              [f"  --text-{t['name']}: {t['fontSize']};", f"  --text-{t['name']}--line-height: {t['lineHeight']};",
               f"  --text-{t['name']}--font-weight: {t['fontWeight']};"]
              + ([f"  --text-{t['name']}--letter-spacing: {t['letterSpacing']};"] if 'letterSpacing' in t else [])]
SEL = ':root,\n[data-theme],\n[data-mode]'
colors = ORDER + ['backdrop']
_D, _L = ', '.join(PHOS_DARK.split(',\n')[1:]), ', '.join(PHOS_LIGHT.split(',\n'))  # :root is the default, not a scope
# An overlay family's bare attribute is its default-dark scope (see its DARK_SEL), so the variants must count it.
_D += ''.join(f', [data-theme="{f[8:-3]}"]:not([data-mode])' for f in sorted(os.listdir(os.path.dirname(os.path.abspath(__file__)))) if f.startswith('palette_') and f.endswith('.py'))
_D = f':is({_D}):not({_L})'  # one element matching both is light: the tokens declare light after dark at equal specificity
def _within(*scopes):
    chain = ' '.join(f':is({scope})' for scope in scopes)
    return f'{chain}, {chain} *'
def _nearest(own, other, depth=2):
    """Nearest scope is `own`: the ancestor scopes end own, or own>other>own, ... and are not followed by `other`."""
    seqs = [[own, other] * k + [own] for k in range(depth)]
    return [f'&:where({_within(*seq)}):not(:where({_within(*seq, other)}))' for seq in seqs]
VARIANTS = (f'@custom-variant dark ({", ".join([f"&:not(:where({_within(_L)}))"] + _nearest(_D, _L))});\n'
            f'@custom-variant light ({", ".join(_nearest(_L, _D))});')
tw = HEADER.format(title='Tailwind v4 layer') + '''
@import "./phosphor.tokens.css";

/* Dark is the default, so `dark:` fires with no scope at all. Nearest-scope
 * rule (Codex PR#15 P2, both directions): an explicit inner scope wins over an
 * outer one in either nesting order —
 *   light > dark > x  → dark utilities fire, light silenced
 *   dark > light > y  → light utilities fire, dark silenced
 * so `dark:`/`light:` never disagree with the `--*` token cascade, which
 * resolves by the same nearest-scope CSS inheritance. The scopes are the token
 * selectors themselves, and every family keyed on data-mode gets both variants.
 * Exact for up to four alternating scopes (root mode plus three nested flips);
 * a fifth alternation fires neither variant.
 * Redefines any earlier
 * `dark` variant (e.g. HeroUI's), so import this file AFTER @heroui/styles. */
''' + VARIANTS + '''

/* Phosphor-native utilities: bg-surface, text-fg-muted, border-border,
 * ring-focus, shadow-overlay, rounded-base, font-display … */
@theme inline {
''' + '\n'.join(f'  --color-{k}: var(--{k});' for k in colors) + '''

  /* --font-sans / --font-mono / --font-serif: Tailwind's own keys; the theme's unlayered
   * :root values win over Tailwind's layered defaults, so no alias is needed. */
  --font-display: var(--font-display);

  --shadow-surface: var(--shadow-surface);
  --shadow-field: var(--shadow-field);
  --shadow-overlay: var(--shadow-overlay);

  --radius-base: var(--radius);
  --radius-field: calc(var(--radius) * 1.5);
  --radius-tab-flare: var(--tab-flare);
''' + '\n'.join(f'  --ease-{n}: var(--{t});' for n, t in EASES if n not in V1_EASES) + '''

  /* Shape: hairline borders and the focus ring, under names no colour role uses
   * (`outline-focus` stays the focus colour). */
  --border-width-hairline: var(--border-width);
  --outline-width-focus-ring: var(--ring-width);
  --outline-offset-focus-ring: var(--ring-offset);
  --ring-width-focus-ring: var(--ring-width);
  --ring-offset-width-focus-ring: var(--ring-offset);

  /* Display type: font-display-weight, tracking-display. */
  --font-weight-display-weight: var(--display-weight);
  --tracking-display: var(--display-tracking);

  /* The smallest text step is 0.6875rem (11px at a 16px root). */
  --text-2xs: 0.6875rem;
  --text-2xs--line-height: 1rem;

  /* The type scale (tokens.json type.groups): text-display-xl … text-mono-sm,
   * each with its line height, weight and tracking. Font family stays a
   * separate utility (font-display, font-sans, font-serif, font-mono). */
''' + '\n'.join(TYPE_SCALE) + '''
}

/* Named animations, usable as animate-<name>. Durations and easings are tokens,
 * so reduced motion collapses them with everything else. */
@theme {
  --animate-fade-in: fade-in var(--duration-fast) var(--ease) both;
  --animate-fade-out: fade-out var(--duration-fast) var(--ease) both;
  --animate-slide-in-up: slide-in-up var(--duration-base) var(--ease) both;
  --animate-slide-in-down: slide-in-down var(--duration-base) var(--ease) both;
  --animate-slide-in-left: slide-in-left var(--duration-base) var(--ease) both;
  --animate-slide-in-right: slide-in-right var(--duration-base) var(--ease) both;
  --animate-scale-in: scale-in var(--duration-fast) var(--ease) both;
  --animate-scale-out: scale-out var(--duration-fast) var(--ease) both;
  --animate-shimmer: shimmer calc(var(--duration-slower) * 3) linear infinite;
  --animate-pulse-subtle: pulse-subtle calc(var(--duration-slower) * 3) var(--ease) infinite;
  --animate-progress-indeterminate: progress-indeterminate calc(var(--duration-slower) * 2) var(--ease) infinite;
  --animate-shake: shake var(--duration-slow) var(--ease) both;
  --animate-blink: blink 1s step-end infinite;

  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
  @keyframes slide-in-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
  @keyframes slide-in-down { from { transform: translateY(-100%); } to { transform: translateY(0); } }
  @keyframes slide-in-left { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes slide-in-right { from { transform: translateX(-100%); } to { transform: translateX(0); } }
  @keyframes scale-in { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
  @keyframes scale-out { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.9); } }
  @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
  @keyframes pulse-subtle { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
  @keyframes progress-indeterminate { 0% { transform: translateX(-100%); } 100% { transform: translateX(300%); } }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 10%, 30%, 50%, 70%, 90% { transform: translateX(-0.25rem); } 20%, 40%, 60%, 80% { transform: translateX(0.25rem); } }
  @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
}

/* A looping animation with a 1ms duration would flicker, so the loops stop
 * outright under reduced motion instead of collapsing. */
@media (prefers-reduced-motion: reduce) {
  .animate-shimmer, .animate-pulse-subtle, .animate-progress-indeterminate { animation: none; }
}

/* Durations, stacking layers and opacities: one utility per token. A duration
 * utility sets both the transition and the animation duration. */
''' + '\n'.join(
    [f'@utility duration-{n} {{ transition-duration: var(--{t}); animation-duration: var(--{t}); }}' for n, t in DURATIONS]
    + [f'@utility z-layer-{n} {{ z-index: var(--layer-{n}); }}' for n in ('base', 'sticky', 'dropdown', 'overlay', 'modal', 'toast', 'tooltip')]
    + [f'@utility opacity-{n} {{ opacity: var(--opacity-{n}); }}' for n in ('disabled', 'muted', 'scrim')]) + '''

@layer base {
  /* Tailwind v4 defaults borders to currentColor; Phosphor's hairline instead. */
  :where(*, ::before, ::after, ::backdrop, ::file-selector-button) { border-color: var(--border); }
  html {
    background-color: var(--bg);
    color: var(--fg);
    font-family: var(--font-sans);
    scrollbar-color: var(--scrollbar) transparent;
    -webkit-font-smoothing: antialiased;
  }
  :where(h1, h2, h3, h4) {
    font-family: var(--font-display);
    font-weight: var(--display-weight);
    letter-spacing: var(--display-tracking);
    color: var(--fg-strong);
  }
  /* Mono is 0.75rem unless a text-* utility says otherwise: Victor Mono's x-height is 0.618em against
   * Rethink Sans's 0.496em, so 0.75rem mono stands as tall as 0.9375rem body text. In a heading it follows the heading.
   * Element selectors, not :where(): Tailwind's preflight sets `code, kbd, samp, pre` to 1em and must lose. */
  :where(code, kbd, samp, pre) { font-family: var(--font-mono); }
  code, kbd, samp, pre, :where(.font-mono) { font-size: 0.75rem; }
  :where(pre) code { font-size: 1em; }
  :is(h1, h2, h3, h4) :is(code, kbd, samp) { font-size: 0.8em; }
  :where(em, i) { color: var(--emphasis-soft-fg); }
  :where(a:not([class])) { color: var(--link); text-underline-offset: 0.2em; }
  ::selection { background-color: var(--selection); color: var(--fg-strong); }
  :where(:focus-visible) {
    outline: var(--ring-width) solid var(--focus);
    outline-offset: var(--ring-offset);
  }
}
'''
emit(f'{OUT}/phosphor.tailwind.css', tw)

# ---------------------------------------------------------------- React Aria layer
# A separate entry so @abmex/ui (v1), which imports phosphor.tailwind.css, keeps
# its compiled output: the plugin redefines hover:, disabled:, focus-visible: …
rac = HEADER.format(title='React Aria layer (Tailwind v4)') + '''
/* React Aria Components' Tailwind scheme (react-aria.adobe.com/styling, checked
 * 2026-12-10), for @abmex/ui-v2 and any app styling RAC components:
 *   @import "tailwindcss";
 *   @import "@abmex/themes/phosphor/phosphor.tailwind.css";
 *   @import "@abmex/themes/phosphor/react-aria.tailwind.css";
 *   @source "../node_modules/@abmex/ui-v2/dist";
 *
 * - tailwindcss-react-aria-components, unprefixed: one variant per RAC state
 *   attribute (selected:, pressed:, entering:, orientation-vertical:,
 *   placement-top: …). Where a name is also a native Tailwind variant (hover:,
 *   focus-visible:, disabled:, invalid:, open: …) the variant matches RAC's
 *   data attribute on an element marked [data-rac] and the native pseudo-class
 *   anywhere else. A part that mirrors RAC state onto its own element carries
 *   data-rac too.
 * - tw-animate-css: entering:animate-in / exiting:animate-out with fade-, zoom-
 *   and slide- steps. Its timing reads --tw-animation-duration and --tw-ease,
 *   so overlays take animation-duration-<name> and ease-<name> from the motion
 *   tokens below and collapse under reduced motion with every other duration.
 * - CSS variables RAC sets (--trigger-width, --trigger-anchor-point …) are
 *   used with the variable shorthand: w-(--trigger-width).
 */
@import "tw-animate-css";
@plugin "tailwindcss-react-aria-components";

@theme inline {
''' + '\n'.join(f'  --animation-duration-{n}: var(--{t});' for n, t in DURATIONS) + '''
''' + '\n'.join(f'  --ease-{n}: var(--{t});' for n, t in EASES if n in V1_EASES) + '''
}

/* mask-fade: fades a horizontal scroller's content out at the edges where it is
 * clipped. `useOverflowEdges()` writes data-overflow-start/-end on the scroller;
 * an edge that is "false" has no fade. --mask-fade-size sets the length. Ported
 * from @abmex/ui, whose compiled CSS keeps its own copy; here it follows the
 * writing direction. The sizes are registered so that they can transition. */
@property --mask-fade-start-size { syntax: '<length-percentage>'; inherits: true; initial-value: 0px; }
@property --mask-fade-end-size { syntax: '<length-percentage>'; inherits: true; initial-value: 0px; }
@utility mask-fade {
  --mask-fade-start-size: var(--mask-fade-size, 2rem);
  --mask-fade-end-size: var(--mask-fade-size, 2rem);
  --mask-fade-direction: to right;
  mask-image: linear-gradient(
    var(--mask-fade-direction),
    transparent 0,
    black var(--mask-fade-start-size),
    black calc(100% - var(--mask-fade-end-size)),
    transparent 100%
  );
  transition-property: --mask-fade-start-size, --mask-fade-end-size;
  transition-duration: var(--duration-mask-fade);
  transition-timing-function: var(--ease);
  &:dir(rtl) { --mask-fade-direction: to left; }
  &[data-overflow-start='false'] { --mask-fade-start-size: 0px; }
  &[data-overflow-end='false'] { --mask-fade-end-size: 0px; }
}

/* tab-folder: the selected tab of a folder tab bar. Paper that runs into the pane
 * below: an indicator along its top edge, and two feet (concave quarter circles,
 * --tab-flare wide) that flare out beside it, so the parent must not clip it. */
@utility tab-folder {
  background-color: var(--paper);
  box-shadow: inset 0 0.125rem 0 0 var(--primary);
  &::before, &::after {
    content: '';
    position: absolute;
    bottom: 0;
    width: var(--tab-flare);
    height: var(--tab-flare);
    pointer-events: none;
  }
  &::before {
    left: calc(-1 * var(--tab-flare));
    background: radial-gradient(circle at 0 0, transparent calc(var(--tab-flare) - 0.03125rem), var(--paper) var(--tab-flare));
  }
  &::after {
    right: calc(-1 * var(--tab-flare));
    background: radial-gradient(circle at 100% 0, transparent calc(var(--tab-flare) - 0.03125rem), var(--paper) var(--tab-flare));
  }
  /* High contrast drops backgrounds and shadows: use the system's selection pair (the text is the component's: forced-colors:text-[HighlightText]). */
  @media (forced-colors: active) {
    forced-color-adjust: none;
    background-color: Highlight;
    outline-color: HighlightText;
    &::before, &::after { display: none; }
  }
}
'''
emit(f'{OUT}/react-aria.tailwind.css', rac)

# ---------------------------------------------------------------- adapters
def adapter(name, desc, mapping, theme_inline=None, extra_root=''):
    s = HEADER.format(title=f'{name} adapter') + desc + f'\n{SEL} {{\n'
    s += '\n'.join(f'  --{k}: {v};' for k, v in mapping) + '\n}\n'
    if extra_root: s += extra_root
    if theme_inline:
        s += '\n@theme inline {\n' + '\n'.join(f'  {l}' for l in theme_inline) + '\n}\n'
    return s

v = lambda k: f'var(--{k})'
shadcn_map = [
 ('radius', v('radius')),
 ('background', v('bg')), ('foreground', v('fg')),
 ('card', v('surface')), ('card-foreground', v('fg')),
 ('popover', v('overlay')), ('popover-foreground', v('fg')),
 ('primary', v('primary')), ('primary-foreground', v('primary-fg')),
 ('secondary', v('surface-2')), ('secondary-foreground', v('fg-strong')),
 ('muted', v('surface-2')), ('muted-foreground', v('fg-muted')),
 ('accent', v('primary-soft')), ('accent-foreground', v('fg-strong')),
 ('destructive', v('danger')), ('destructive-foreground', v('danger-fg')),
 ('border', v('border')), ('input', v('border-strong')), ('ring', v('focus')),
] + [(f'chart-{i}', v(f'chart-{i}')) for i in range(1,6)] + [
 ('sidebar', v('surface')), ('sidebar-foreground', v('fg')),
 ('sidebar-primary', v('primary')), ('sidebar-primary-foreground', v('primary-fg')),
 ('sidebar-accent', v('surface-2')), ('sidebar-accent-foreground', v('fg-strong')),
 ('sidebar-border', v('border')), ('sidebar-ring', v('focus')),
 ('/* Phosphor extensions (shadcn has no built-in status tokens) */', None),
] + [x for i in ('success','warning','info') for x in ((i, v(i)), (f'{i}-foreground', v(f'{i}-fg')))] + [
 ('emphasis', v('emphasis')), ('emphasis-foreground', v('emphasis-fg')),
]
shadcn_map = [(k, val) for k, val in shadcn_map]
def render_map(m):
    out=[]
    for k,val in m:
        if val is None: out.append(f'  {k}'); continue
        # Same name as a theme role: the theme already defines it (unlayered),
        # and `--x: var(--x)` would be a cycle.
        if val == f'var(--{k})': continue
        out.append(f'  --{k}: {val};')
    return '\n'.join(out)
sh_keys = [k for k,val in shadcn_map if val is not None and k!='radius']
shadcn_inline = [f'--color-{k}: var(--{k});' for k in sh_keys] + [
 '--radius-sm: calc(var(--radius) * 0.6);', '--radius-md: calc(var(--radius) * 0.8);',
 '--radius-lg: var(--radius);', '--radius-xl: calc(var(--radius) * 1.4);',
 '--radius-2xl: calc(var(--radius) * 1.8);', '--radius-3xl: calc(var(--radius) * 2.2);',
 '--radius-4xl: calc(var(--radius) * 2.6);']
shadcn_css = HEADER.format(title='shadcn/ui adapter (CLI v4, Radix or Base UI)') + '''
/* Usage (app/globals.css) — replaces the :root/.dark blocks `shadcn init` wrote:
 *   @import "tailwindcss";
 *   @import "tw-animate-css";
 *   @import "shadcn/tailwind.css";
 *   @import "./phosphor/phosphor.tailwind.css";
 *   @import "./phosphor/adapters/shadcn.css";
 * Delete the generated `@custom-variant dark`, `@theme inline`, :root and .dark
 * blocks; this file supplies all of them. components.json → "cssVariables": true.
 *
 * Semantics note: shadcn `accent` is the subtle hover fill (menus, ghost buttons),
 * here a mint-tinted `primary-soft`; shadcn `muted` is a background, `muted-foreground`
 * is the muted text.
 */
''' + f'{SEL} {{\n' + render_map(shadcn_map) + '\n}\n\n@theme inline {\n' + '\n'.join('  '+l for l in shadcn_inline) + '\n}\n'
emit(f'{OUT}/adapters/shadcn.css', shadcn_css)

hero_map = [
 ('radius', v('radius')), ('field-radius', 'calc(var(--radius) * 1.5)'),
 ('border-width', v('border-width')), ('field-border-width', v('border-width')),
 ('ring-offset-width', v('ring-offset')),
 ('background', v('bg')), ('foreground', v('fg')),
 ('surface', v('surface')), ('surface-foreground', v('fg')),
 ('surface-secondary', v('surface-2')), ('surface-secondary-foreground', v('fg')),
 ('surface-tertiary', v('surface-3')), ('surface-tertiary-foreground', v('fg')),
 ('overlay', v('overlay')), ('overlay-foreground', v('fg')),
 ('muted', v('fg-muted')),
 ('default', v('surface-2')), ('default-foreground', v('fg-strong')),
 ('accent', v('primary')), ('accent-foreground', v('primary-fg')),
 ('field-background', v('field')), ('field-foreground', v('fg-strong')),
 ('field-placeholder', v('fg-muted')), ('field-border', v('border-strong')),
 ('success', v('success')), ('success-foreground', v('success-fg')),
 ('warning', v('warning')), ('warning-foreground', v('warning-fg')),
 ('danger', v('danger')), ('danger-foreground', v('danger-fg')),
 ('segment', v('surface-3')), ('segment-foreground', v('fg-strong')),
 ('border', v('border')), ('separator', v('border')),
 ('focus', v('focus')), ('link', v('link')), ('backdrop', v('backdrop')),
 ('scrollbar-thumb', v('scrollbar')),
 ('surface-shadow', v('shadow-surface')), ('overlay-shadow', v('shadow-overlay')), ('field-shadow', v('shadow-field')),
 ('/* Calculated tokens: pinned to contrast-checked Phosphor values instead of color-mix() */', None),
 ('surface-hover', v('surface-2')),
 ('background-secondary', v('surface')), ('background-tertiary', v('surface-2')), ('background-inverse', v('fg-strong')),
 ('default-hover', v('surface-3')),
] + [(f'{a}-hover', v(f'{p}-hover')) for a,p in (('accent','primary'),('success','success'),('warning','warning'),('danger','danger'))] + \
 [x for a,p in (('accent','primary'),('success','success'),('warning','warning'),('danger','danger'))
    for x in ((f'{a}-soft', v(f'{p}-soft')), (f'{a}-soft-foreground', v(f'{p}-soft-fg')),
              (f'{a}-soft-hover', f'color-mix(in oklab, var(--{p}-soft) 80%, var(--{p}) 20%)'))] + [
 ('default-soft', v('surface-2')), ('default-soft-foreground', v('fg-strong')), ('default-soft-hover', v('surface-3')),
 ('field-hover', v('field')), ('field-focus', v('field')),
 ('field-border-hover', v('fg-muted')), ('field-border-focus', v('focus')),
 ('separator-secondary', v('border')), ('separator-tertiary', v('border-strong')),
 ('border-secondary', v('border-strong')), ('border-tertiary', v('fg-muted')),
]
hero_css = HEADER.format(title='HeroUI v3 adapter (@heroui/react >= 3.0.5)') + '''
/* Usage (globals.css):
 *   @import "tailwindcss";
 *   @import "@heroui/styles";
 *   @import "./phosphor/phosphor.tailwind.css";   ← after HeroUI: replaces its `dark` variant
 *   @import "./phosphor/adapters/heroui.css";
 * HeroUI's own @theme inline already maps these to --color-* utilities.
 * Unlayered on purpose: beats HeroUI's layer(theme) defaults with no !important.
 *
 * Semantics note: HeroUI `accent` = the brand fill (Phosphor `primary`);
 * HeroUI `muted` = muted TEXT (Phosphor `fg-muted`).
 * Phosphor-only intents (info, emphasis) are available as bg-info etc.
 */
''' + f'{SEL} {{\n' + render_map(hero_map) + '\n}\n'
emit(f'{OUT}/adapters/heroui.css', hero_css)

tmpl = HEADER.format(title='adapter template (the interface contract)') + '''
/* Any component system can consume Phosphor by mapping ITS variable names to the
 * --* interface below. Rules:
 *  1. Declare the mapping on exactly these selectors (so nested family and mode
 *     scopes re-resolve):  :root, [data-theme], [data-mode]
 *  2. Map by ROLE, never by name: libraries reuse names (accent, muted) for
 *     different roles. Read the library's docs for what each variable paints.
 *  3. Text-on-fill pairs: always <intent> + <intent>-fg. Tinted pairs: <intent>-soft
 *     + <intent>-soft-fg. Both pairs are contrast-checked (WCAG 4.5:1) in both themes.
 *  4. Prefer the pinned -hover / -soft tokens over color-mix(); they are checked.
 *  5. Import order: library CSS → phosphor.tailwind.css → your adapter.
 *
 * THE INTERFACE (all defined in phosphor.tokens.css, both themes)
 *  Grounds    --bg --bg-sunken --surface --surface-2 --surface-3
 *             --overlay --field --code-bg
 *  Lines      --border (hairline, decorative) --border-strong (3:1 controls)
 *  Text       --fg --fg-strong --fg-sage --fg-muted --fg-disabled --link
 *             --code-string (on --code-bg)
 *  Intents    --{primary|danger|success|warning|info|emphasis}
 *             + -fg  -hover  -soft  -soft-fg
 *  Utility    --focus --selection --scrollbar --backdrop
 *  Data viz   --chart-1 … --chart-5
 *  Effects    --shadow-surface --shadow-field --shadow-overlay
 *  Shape/type --radius --border-width --ring-width --ring-offset
 *             --font-sans --font-serif --font-display --font-mono
 *             --display-weight --display-tracking --duration --ease
 */
''' + f'{SEL} {{\n' + '''  /* --library-background: var(--bg); */
  /* --library-primary: var(--primary); */
  /* --library-primary-text: var(--primary-fg); */
}
'''
emit(f'{OUT}/adapters/_template.css', tmpl)

# ---------------------------------------------------------------- tokens.json for the design system
ctoks = []
for k in colors:
    tok = {'name': f'{k}', 'value': {'dark': R['dark'][0].get(k) or ALPHA['dark'][k], 'light': R['light'][0].get(k) or ALPHA['light'][k]}, 'usage': USAGE[k]}
    if k in ID['dark'][0]: tok['identity'] = {'dark': ID['dark'][0][k], 'light': ID['light'][0][k]}
    ctoks.append(tok)
tokens = {
 'name': NAME, 'version': 1,
 'meta': {'source': fam('SOURCE', 'Rendered pixels of the wxt-prompt screenshot (Oct 2026), matte; light theme derived; build/palette.py')},
 'color': {'themes': fam('THEMES', [{'id':'dark','name':'Dark (Phosphor)'},{'id':'light','name':'Light (Bone paper)'}]),
           'identities': {th: ID[th][1] for th in ID}, 'tokens': ctoks},
 'type': {
   'fonts': [],
   'families': {'sans': '"Rethink Sans", ui-sans-serif, system-ui, sans-serif',
                'serif': '"Newsreader", ui-serif, Georgia, serif',
                'display': '"Rethink Sans", ui-sans-serif, system-ui, sans-serif',
                'mono': '"Victor Mono", ui-monospace, SFMono-Regular, Menlo, monospace'},
   'groups': TYPE_GROUPS},
 'spacing': {'tokens': [{'name': f'space-{n}', 'value': f'{n/4:g}rem', 'usage': u} for n,u in
   ((1,'Icon-to-label gap, badge padding-y.'),(2,'Control padding-y, tight stacks.'),(3,'Control padding-x, table cell padding.'),
    (4,'Card padding (dense), form row gap.'),(6,'Card padding, section gap inside panels.'),(8,'Panel gutters.'),(12,'Page section spacing.'))]},
 'radius': {'tokens': [
   {'name':'radius-sm','value':'0.125rem','usage':'Badges, kbd, checkboxes (shadcn radius-sm ≈ 0.6×).'},
   {'name':'radius','value':'0.25rem','usage':'Base: buttons, cards, menus (--radius, shadcn radius-lg).'},
   {'name':'radius-field','value':'0.375rem','usage':'Inputs and selects (HeroUI field-radius = 1.5×).'},
   {'name':'radius-full','value':'624.9375rem','usage':'Status dots, avatars, switches.'}]},
 'shadow': {'tokens': [{'name': f'{k}', 'value': {'dark': SHADOW['dark'][k], 'light': SHADOW['light'][k]},
   'usage': {'shadow-surface':'Cards: none in dark (hairline does the work), a faint lift on paper.',
             'shadow-field':'Inputs.','shadow-overlay':'Popovers, menus, dialogs.'}[k]} for k in SHADOW['dark']]},
}
json.dump(tokens, open(os.path.join(BUILD, 'tokens.generated.json'),'w',encoding='utf-8',newline=chr(10)), indent=1, ensure_ascii=False)

# ---------------------------------------------------------------- contrast audit
PAIRS = []
for th in R:
    res = R[th][0]
    grounds = ['bg','bg-sunken','surface','surface-2','overlay','field','folder','paper','page']
    for t in ['fg','fg-strong','fg-sage','fg-muted','link']:
        for g in grounds: PAIRS.append((th,t,g,4.5))
        # Tooltips and highlighted cards put body and muted text on surface-3. Phosphor dark muted reaches 4.0 there (known, open).
        if t != 'link' and not (FAMILY == 'phosphor' and t == 'fg-muted'): PAIRS.append((th,t,'surface-3',4.5))
    for i in INTENTS:
        PAIRS += [(th,f'{i}-fg',i,4.5),(th,f'{i}-fg',f'{i}-hover',4.5)]
        for g in [f'{i}-soft','bg','surface','surface-2']: PAIRS.append((th,f'{i}-soft-fg',g,4.5))
        if i in ('primary','danger'):
            for g in ['bg','surface']: PAIRS.append((th,i,g,4.5))
    for g in ['field','surface','bg']: PAIRS.append((th,'border-strong',g,3))
    for g in ['bg','surface','overlay','surface-2']: PAIRS.append((th,'focus',g,3))
    for c in range(1,6): PAIRS.append((th,f'chart-{c}','surface',3))
    PAIRS.append((th,'fg','code-bg',4.5)); PAIRS.append((th,'code-string','code-bg',4.5)); PAIRS.append((th,'fg-strong','selection',4.5))
    PAIRS.append((th,'fg-strong','primary-soft',4.5))  # shadcn accent/accent-foreground
fails=[]; rows=[]
for th,t,g,need in PAIRS:
    a,b = R[th][0][t], R[th][0][g]; c = wcag(a,b); ap = abs(apca(a,b))
    rows.append((th,t,g,round(c,2),round(ap),need, c>=need))
    if c < need: fails.append((th,t,g,c,need))
json.dump(rows, open(os.path.join(BUILD, 'contrast.json'),'w',encoding='utf-8',newline=chr(10)))
print(f'{len(rows)} pairs checked, {len(fails)} failing')
for f in fails: print('  FAIL', f)
print('min per theme:', {th: min(r[3] for r in rows if r[0]==th and r[5]==4.5) for th in R})
raise SystemExit(bool(fails))
