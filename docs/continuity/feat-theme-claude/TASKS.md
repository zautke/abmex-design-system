# Tasks: feat/theme-claude

- [x] Measure both screenshots; palette, 210 contrast pairs, 0 failing
- [x] Newsreader files, licence and `--font-serif` in `@abmex/themes`
- [x] Styleguide: default fonts, never pure white; generator rejects pure white (`cev` exempt)
- [x] `claude` in the Storybook family toolbar, pane controls and a `Families / Claude` story
- [x] Theme demo: template, `scripts/theme_demo.py`, `audit.js`; `--check` in `pnpm check`
- [x] kb protocols: default fonts, never pure white, theme demo
- [x] Demo page sent to the owner and opened in their Chrome
- [ ] Owner answer: release with these colours
- [ ] Owner answer: pure white in `cev`
- [ ] Release commit, Storybook step, Codex review, merge, tag, publish, records, housecleaning

## For the Storybook step

- `ABMEX/Theme/Families / Claude` (new story) and the family toolbar entry
- `ABMEX/Theme/Modes / NestedFlip` with `claude` as the outer family
- `ABMEX/Tokens/Typography / Families`: the `serif` row must render in Newsreader
- `docs/governance/STYLEGUIDE.md` section 4 and `TOKENS.md`

## Follow-ups, not in this branch

- `cev` sets its own fallback fonts and role descriptions still use Phosphor's wording there
