# Remember: feat/theme-claude

- `--warning` is a fill. Text uses `--warning-soft-fg`, strings in code use `--code-string`. The governance rule `warning-as-text` fails anything else.
- A palette spec may set `<intent>-hover` and `<intent>-soft` itself; otherwise they are derived.
- `build.py` and `test_build.py` copy the palettes by name: a new `palette_<family>.py` must be added to the lists in `test_build.py`.
- `packages/themes/demo/dist/` is git-ignored. Rebuild with `python3 scripts/theme_demo.py -f claude`.
- Only one branch at a time can own the live Storybook, and it is shared with other sessions: claim it on the blackboard.
- `publish.yml` publishes every package whose version is not on npm, and npm shows a new version some minutes after the run ends.
- On a loaded Mac, Virtualizer stories hit vitest's 5 s limit. Use `--maxWorkers=2`; GitHub CI is the reliable result.
