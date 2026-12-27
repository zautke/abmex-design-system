# Session log: feat/theme-claude

## 2026-12-26: theme demo and protocol

- Built `packages/themes/demo/theme-demo.html` and `scripts/theme_demo.py` (`300a006`). Browser audit: 60 roles; 48 colours in dark, 54 in light; 0 unused; no text under 4.5:1; no console errors. `phosphor` and `cev` pass too.
- Looking at the page found what the checks did not: grey light sidebar (the source is paper white), descriptions borrowed from Phosphor, a list running off narrow screens, an inspector listing overridden colours. All fixed.
- Wrote kb `protocol-theme-demo`; opened the page in the owner's Chrome.

## 2026-12-24: theme family

- The two pasted images did not reach the session; the owner pointed to the Drive folder.
- `47419c8`: palette, fonts, rulings, Storybook entries, tests. `1ddd597`: styleguide fonts and the task's changelog section.
- Mid-task ruling "never pure white": dark titles became `#f9f9f7`, light menus and active tab `#fefefe`.
- Before this branch, same session: 0.0.37 (`--code-string`, mermaid tooltip) and 0.0.39 / ai 0.0.5 (`warning-as-text`) released and published.
