# Plans: feat/theme-claude

## Goal

A third theme family, `claude`, with a dark and a light mode, from **all** colours in the owner's two screenshots of the Claude desktop app, plus three owner rulings carried into the system.

## Facts

- Source: Google Drive `My Drive/assets/claude_colorscheme/full_dark.png` and `full_light.png`, synced on largo. Their profile is BT.2020; colours were read after conversion to sRGB.
- `palette_claude.py`: `MEASURED` names every colour with the place it was found. Colours without a role are still published as identities (`EXTRA`).
- Owner rulings: org default fonts are Rethink Sans, Newsreader and Victor Mono, all variable (2026-12-24); never pure white, always a slight offset (2026-12-24); a theme is shown with a demo page that gives every colour a job (2026-12-26).
- kb: `protocols/design-system/protocol-org-default-fonts`, `protocol-never-pure-white`, `protocol-theme-demo`.

## Non-goals

- No change to the values of `phosphor` or `cev`.
- No new component.
