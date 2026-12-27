# Instructional insights: feat/theme-claude

- 2026-12-26: a passing coverage check is not a good demo. Compare each screen with the source picture, in every mode and at phone width.
- 2026-12-26: a check that passes on its first run proves nothing until it has been made to fail. `theme_demo.py --self-test` breaks the template four ways.
- 2026-12-24: read the colour profile before sampling a screenshot. Raw pixel values of a wide-gamut image are not sRGB.
- 2026-12-24: when a colour is wrong in one component, ask what role it plays. The fix belongs in the theme, with a gate, not in the component.
- 2026-12-24: when pasted images are missing, say so and ask for a path. Do not rebuild a palette from memory of a brand.
