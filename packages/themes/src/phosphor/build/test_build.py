#!/usr/bin/env python3
"""Run generator in isolation; contrast failures must fail the process."""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

SRC = pathlib.Path(__file__).resolve().parents[2]


def color_roles(css):
    """Role names declared in the mode blocks (everything before the non-color :root block)."""
    roles = css.split('theme-editor: roles', 1)[1].split('theme-editor: roles-end')[0].split('\n:root {', 1)[0]
    return set(re.findall(r'^\s*(--[a-z0-9-]+):', roles, re.M))


class GeneratorTest(unittest.TestCase):
    def test_contrast_gate(self):
        with tempfile.TemporaryDirectory() as directory:
            build = pathlib.Path(directory) / 'phosphor' / 'build'
            build.mkdir(parents=True)
            for name in ('build.py', 'palette.py', 'palette_cev.py', 'palette_claude.py', 'color.py'):  # palette_*: the bridge lists every family's default scope
                shutil.copyfile(pathlib.Path(__file__).with_name(name), build / name)
            shutil.copyfile(SRC / 'motion.tokens.json', pathlib.Path(directory) / 'motion.tokens.json')  # motion utilities
            # a catalogue whose type scale has drifted: the generator puts it right
            catalogue = json.loads((SRC / 'phosphor' / 'tokens.json').read_text())
            catalogue['type']['groups'] = []
            (build.parent / 'tokens.json').write_text(json.dumps(catalogue))
            command = [sys.executable, str(build / 'build.py')]
            passed = subprocess.run(command, cwd=directory, capture_output=True, text=True)
            self.assertEqual(passed.returncode, 0, passed.stdout + passed.stderr)
            self.assertIn('208 pairs checked, 0 failing', passed.stdout)
            css = (build.parent / 'phosphor.tokens.css').read_text()
            # mono size: element selectors, or Tailwind's preflight (code, kbd, samp, pre at 1em) wins and code is 16px
            self.assertIn('  code, kbd, samp, pre, :where(.font-mono) { font-size: 0.75rem; }', (build.parent / 'phosphor.tailwind.css').read_text())
            # committed outputs are the generator's outputs: a generator edit that moves them shows in review
            for name in ('phosphor.tokens.css', 'phosphor.tailwind.css', 'react-aria.tailwind.css', 'tokens.json'):
                self.assertEqual((build.parent / name).read_text(), (SRC / 'phosphor' / name).read_text(), name)
            self.assert_tailwind_coverage(build.parent)
            self.assert_type_scale(build.parent)
            self.assertIn('--folder:', css)
            self.assertIn('--tab-flare:', css)
            self.assertNotIn('--ph-', css)
            # Layer 1 identities, Layer 2 roles alias them; no raw color on a role
            self.assertIn('theme-editor: identities', css)
            self.assertIn('--mint: oklch(', css)
            self.assertIn('--primary: var(--mint);', css)
            self.assertIn('--bg: var(--bone);', css)
            roles = css.split('theme-editor: roles', 1)[1].split('theme-editor: roles-end')[0]
            self.assertNotRegex(roles, r'--[a-z0-9-]+: oklch\(')
            # an unnamed color fails the build
            palette = build / 'palette.py'
            palette.write_text(palette.read_text().replace("'fg': 'khaki', ", ''))
            unnamed = subprocess.run(command, cwd=directory, capture_output=True, text=True)
            self.assertNotEqual(unnamed.returncode, 0)
            self.assertIn('has no identity', unnamed.stdout + unnamed.stderr)
            shutil.copyfile(pathlib.Path(__file__).with_name('palette.py'), palette)
            generator = build / 'build.py'
            generator.write_text(generator.read_text().replace(
                'fails=[]; rows=[]', 'wcag = lambda a, b: 1\nfails=[]; rows=[]'))
            failed = subprocess.run(command, cwd=directory, capture_output=True, text=True)
            self.assertNotEqual(failed.returncode, 0)
            self.assertIn('208 pairs checked, 208 failing', failed.stdout, failed.stderr)

    def assert_type_scale(self, out):
        """Owner, 2026-12-27: content is 14px, monospace is 12px; the catalogue lists what the CSS has."""
        tw = (out / 'phosphor.tailwind.css').read_text()
        styles = {s['name']: s for g in json.loads((out / 'tokens.json').read_text())['type']['groups'] for s in g['styles']}
        self.assertEqual({n: styles[n]['fontSize'] for n in ('content', 'body', 'mono', 'mono-sm', 'mono-emphasis')},
                         {'content': '0.875rem', 'body': '0.875rem', 'mono': '0.75rem', 'mono-sm': '0.6875rem', 'mono-emphasis': '0.75rem'})
        self.assertIn('--text-content: var(--text-sm);', tw)
        for name, style in styles.items():
            if name == 'content':
                continue
            for key, value in (('', style['fontSize']), ('--line-height', style['lineHeight']), ('--font-weight', style['fontWeight'])):
                self.assertIn(f'--text-{name}{key}: {value};', tw)

    def assert_tailwind_coverage(self, out):
        """Every token a component can use reaches a utility in the Tailwind theme file or the React Aria layer."""
        tw = (out / 'phosphor.tailwind.css').read_text()
        rac = (out / 'react-aria.tailwind.css').read_text()
        both = tw + rac
        # colour roles of both families (cev overlays phosphor's role names; data-theme selects the family)
        for family in ('phosphor/phosphor.tokens.css', 'cev/cev.tokens.css'):
            for role in color_roles((SRC / family).read_text()):
                if role.startswith(('--shadow-', '--font-', '--radius')):  # cev's own non-colour overrides
                    self.assertIn(f'var({role})', tw, f'{family} {role}')
                else:
                    self.assertIn(f'--color-{role[2:]}: var({role});', tw, f'{family} {role}')
        # every motion and scale token
        for css in ('motion.css', 'scale.css'):
            names = set(re.findall(r'^\s*(--[a-z0-9-]+):', (SRC / 'phosphor' / css).read_text(), re.M))
            names = {n for n in names if not n.endswith('-duration')}  # deprecated --<name>-duration aliases
            for name in names:
                self.assertIn(f'var({name})', both, f'{css} {name}')
        for name in ('--radius', '--tab-flare', '--border-width', '--ring-width', '--ring-offset', '--display-weight', '--display-tracking'):
            self.assertIn(f'var({name})', tw, name)
        for step in ('display-xl', 'title', 'content', 'body', 'label', 'mono-sm'):
            self.assertIn(f'--text-{step}: ', tw, step)
        # the React Aria layer: plugin and animations, and only there (v1 imports the theme file)
        self.assertIn('@plugin "tailwindcss-react-aria-components";', rac)
        self.assertIn('@import "tw-animate-css";', rac)
        self.assertIn('--animation-duration-fast: var(--duration-fast);', rac)
        self.assertNotIn('@plugin', tw)
        self.assertNotIn('tw-animate', tw.split('*/', 1)[1])

    def test_tailwind_coverage_negative(self):
        """N: a token without a utility fails the coverage check."""
        with tempfile.TemporaryDirectory() as directory:
            out = pathlib.Path(directory)
            for name in ('phosphor.tailwind.css', 'react-aria.tailwind.css'):
                shutil.copyfile(SRC / 'phosphor' / name, out / name)
            tw = out / 'phosphor.tailwind.css'
            tw.write_text(tw.read_text().replace('  --ease-tab-enter: var(--tab-enter-ease);\n', ''))
            with self.assertRaises(AssertionError):
                self.assert_tailwind_coverage(out)

    def test_cev_family(self):
        with tempfile.TemporaryDirectory() as directory:
            build = pathlib.Path(directory) / 'phosphor' / 'build'
            build.mkdir(parents=True)
            for name in ('build.py', 'palette.py', 'palette_cev.py', 'palette_claude.py', 'color.py'):
                shutil.copyfile(pathlib.Path(__file__).with_name(name), build / name)
            shutil.copyfile(SRC / 'motion.tokens.json', pathlib.Path(directory) / 'motion.tokens.json')
            command = [sys.executable, '-B', str(build / 'build.py'), '-f', 'cev']  # -B: same-size palette edits must not hit a stale .pyc
            run = lambda: subprocess.run(command, cwd=directory, capture_output=True, text=True)
            passed = run()
            self.assertEqual(passed.returncode, 0, passed.stdout + passed.stderr)
            self.assertIn('210 pairs checked, 0 failing', passed.stdout)
            out = pathlib.Path(directory) / 'cev'
            self.assertTrue((out / 'build' / 'tokens.generated.json').exists())
            # an overlay family writes only its tokens: no bridge, no adapters
            self.assertFalse((build.parent / 'phosphor.tailwind.css').exists())
            css = (out / 'cev.tokens.css').read_text()
            self.assertEqual(css, (SRC / 'cev' / 'cev.tokens.css').read_text())
            # interchangeable families: every phosphor color role has a cev value in both modes
            phosphor = color_roles((SRC / 'phosphor' / 'phosphor.tokens.css').read_text())
            self.assertTrue(phosphor)
            self.assertEqual(phosphor - color_roles(css), set())
            self.assertIn('[data-theme="cev"] [data-mode="light"]', css)  # nested scope re-resolves
            self.assertNotIn('@import', css)
            self.assertIn('[data-theme="cev"][data-mode="light"]', css)
            self.assertIn('--radius: 0.5rem;', css)
            roles = css.split('theme-editor: roles', 1)[1].split('theme-editor: roles-end')[0]
            dark, light = roles.split('color-scheme: light;')
            for block in (dark, light):
                for role in ('bg', 'surface-2', 'primary-fg', 'emphasis-soft-fg', 'link', 'chart-5', 'shadow-overlay', 'backdrop'):
                    self.assertIn(f'--{role}: ', block)
            identities = css.split('theme-editor: identities', 1)[1].split('identities-end')[0]
            names = set(re.findall(r'^  --([a-z0-9-]+):', identities, re.M))
            self.assertTrue(names and all(n.startswith('cev-') for n in names), names)
            palette = build / 'palette_cev.py'
            original = palette.read_text()
            # N1: a muted text colour below AA fails the contrast gate
            palette.write_text(original.replace("'fg-muted': '#a0a0a0'", "'fg-muted': '#555555'"))
            low = run()
            self.assertNotEqual(low.returncode, 0)
            self.assertIn('FAIL', low.stdout)
            # N2: an unnamed colour fails the identity gate
            palette.write_text(original + "\ndel IDENTITY['dark']['fg-disabled']\n")
            unnamed = run()
            self.assertNotEqual(unnamed.returncode, 0)
            self.assertIn('has no identity', unnamed.stdout + unnamed.stderr)
            # N3: a family without its own shadows fails instead of inheriting phosphor's
            palette.write_text(original.replace('SHADOW = {', '_SHADOW = {'))
            leak = run()
            self.assertNotEqual(leak.returncode, 0)
            self.assertIn("has no attribute 'SHADOW'", leak.stderr)

    def test_claude_family(self):
        with tempfile.TemporaryDirectory() as directory:
            build = pathlib.Path(directory) / 'phosphor' / 'build'
            build.mkdir(parents=True)
            for name in ('build.py', 'palette.py', 'palette_cev.py', 'palette_claude.py', 'color.py'):
                shutil.copyfile(pathlib.Path(__file__).with_name(name), build / name)
            shutil.copyfile(SRC / 'motion.tokens.json', pathlib.Path(directory) / 'motion.tokens.json')
            command = [sys.executable, '-B', str(build / 'build.py'), '-f', 'claude']
            run = lambda: subprocess.run(command, cwd=directory, capture_output=True, text=True)
            passed = run()
            self.assertEqual(passed.returncode, 0, passed.stdout + passed.stderr)
            self.assertIn('210 pairs checked, 0 failing', passed.stdout)
            css = (pathlib.Path(directory) / 'claude' / 'claude.tokens.css').read_text()
            self.assertEqual(css, (SRC / 'claude' / 'claude.tokens.css').read_text())
            phosphor = color_roles((SRC / 'phosphor' / 'phosphor.tokens.css').read_text())
            self.assertEqual(phosphor - color_roles(css), set())
            # every measured colour is published, in the mode it was measured in
            sys.path.insert(0, str(pathlib.Path(__file__).parent))
            from palette_claude import MEASURED
            identities = css.split('theme-editor: identities', 1)[1].split('identities-end')[0]
            for mode, block in zip(('dark', 'light'), identities.split('[data-theme="claude"][data-mode="light"]')):
                for colour, (name, _) in MEASURED[mode].items():
                    self.assertRegex(block, rf'--{name}: oklch.*{colour} ')
            # N1: pure white fails the build
            palette = build / 'palette_claude.py'
            original = palette.read_text()
            palette.write_text(original.replace("'overlay': '#fefefe'", "'overlay': '#ffffff'").replace("  'light': {\n    '#0a0a0a'", "  'light': {\n    '#ffffff': ('claude-white', ''), '#0a0a0a'"))
            white = run()
            self.assertNotEqual(white.returncode, 0)
            self.assertIn('pure white', white.stderr)


if __name__ == '__main__':
    unittest.main()
