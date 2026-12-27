#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""theme_demo.py - one self-contained HTML page that shows a theme family doing real work.

Builds packages/themes/demo/theme-demo.html for one family: inlines its CSS and fonts and adds the
token data. Fails when a role or a colour of the family has no place in the demo's own rules, when
the demo writes a literal colour, or when the family holds pure white. The page checks the same
again in the browser: `window.themeDemo.unused` is empty. Rules: kb
protocols/design-system/protocol-theme-demo. Standard library only.
"""
import argparse
import base64
import html
import importlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "packages/themes/src"
BUILD = SRC / "phosphor/build"
TEMPLATE = ROOT / "packages/themes/demo/theme-demo.html"
FAMILIES = ["phosphor", *sorted(p.stem.removeprefix("palette_") for p in BUILD.glob("palette_*.py"))]
WHITE = re.compile(r"#fff(?:fff)?\b|rgba?\(\s*255[ ,]+255[ ,]+255|:\s*white\b", re.I)


def Usage():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0], formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-f", "--family", choices=FAMILIES, help="theme family to build")
    ap.add_argument("-o", "--output", type=Path, help="file to write (default: packages/themes/demo/dist/<family>.html)")
    ap.add_argument("-c", "--check", action="store_true", help="check every family; write nothing")
    ap.add_argument("-s", "--self-test", action="store_true", help="prove that the check catches each fault")
    return ap


def inline_css(path):
    """The stylesheet with its relative @imports and fonts inlined."""
    css = path.read_text(encoding="utf-8")
    css = re.sub(r'@import "(\./[^"]+)";', lambda m: inline_css(path.parent / m[1]), css)
    css = re.sub(r', url\("[^"]+"\) format\("woff2"\)', "", css)  # the second format of the same file
    return re.sub(r'url\("(\./[^"]+\.woff2)"\)',
                  lambda m: f'url("data:font/woff2;base64,{base64.b64encode((path.parent / m[1]).read_bytes()).decode()}")', css)


def modes_of(family):
    """{mode: {roles, identities}} from the generated token data."""
    color = json.loads((SRC / family / "build/tokens.generated.json").read_text(encoding="utf-8"))["color"]
    sys.path.insert(0, str(BUILD))
    measured = getattr(importlib.import_module("palette" if family == "phosphor" else f"palette_{family}"), "MEASURED", {})
    out = {}
    for mode in ("dark", "light"):
        roles = {t["name"]: {"hex": t["value"][mode], "usage": t["usage"].replace("`", ""),
                             "identity": t.get("identity", {}).get(mode)} for t in color["tokens"]}
        places = {name: where for name, where in measured.get(mode, {}).values()}
        identities = {}
        for name, hex_ in color["identities"][mode].items():
            by = [r for r, t in roles.items() if t["identity"] == name]
            job = f"In the source: {places[name]}." if name in places else ""
            identities[name] = {"hex": hex_, "job": (job + (f" Role: {', '.join(by)}." if by else "")).strip()}
        out[mode] = {"roles": roles, "identities": identities}
    return out


def demo_vars(css, family):
    """What each --d-* name stands for, per mode: the family's block over the :root defaults."""
    def block(selector):
        m = re.search(re.escape(selector) + r"\s*\{([^}]*)\}", css)
        return dict(re.findall(r"--(d-[\w-]+):\s*var\(--([\w-]+)\)", m[1])) if m else {}
    base = block(":root")
    dark = base | block(f'[data-theme="{family}"][data-mode="dark"]')
    return {"dark": dark, "light": base | dark | block(f'[data-theme="{family}"][data-mode="light"]')}


def faults(template, family, modes):
    css = re.search(r'<style id="demo-css">(.*?)</style>', template, re.S)[1]
    use = re.sub(r"/\* 5 atlas.*?(?=@media)", "", css, flags=re.S)  # the atlas shows every colour; that is not a use
    use = re.sub(r"(?::root|\[data-theme[^{]*)\s*\{[^}]*\}", "", use)
    body = template.split("<body>", 1)[1].split("<script", 1)[0]
    names = set(re.findall(r"var\(--([\w-]+)", use + body))
    demo, out = demo_vars(css, family), []
    for mode, data in modes.items():
        used = {demo[mode].get(n, n) for n in names}
        used |= {data["roles"][n]["identity"] for n in used if n in data["roles"]}
        out += [f"{family} {mode}: role {n} has no place in the demo" for n in data["roles"] if n not in used]
        out += [f"{family} {mode}: colour {n} has no place in the demo" for n in data["identities"] if n not in used]
        if family != "cev":  # recorded exception, STYLEGUIDE.md section 4
            out += [f"{family} {mode}: {n} is pure white" for n, c in data["identities"].items() if WHITE.search(c["hex"])]
    out += [f"template: literal colour {m}" for m in re.findall(r"#[0-9a-fA-F]{3,8}\b(?=[;\s,)])|\b(?:rgba?|hsla?|oklch)\(", css + body)]
    return out


def build(family):
    template, modes = TEMPLATE.read_text(encoding="utf-8"), modes_of(family)
    bad = faults(template, family, modes)
    css = inline_css(SRC / "phosphor/phosphor.fonts.css") + inline_css(SRC / "phosphor/phosphor.tokens.css")
    if family != "phosphor":
        css += inline_css(SRC / family / f"{family}.tokens.css")
    data = json.dumps({"family": family, "modes": modes, "demo": demo_vars(template, family)}, ensure_ascii=False).replace("</", "<\\/")
    title = {"cev": "CEV"}.get(family, family.capitalize())
    page = (template.replace("/*__THEME_CSS__*/", css).replace("/*__DATA__*/", data)
            .replace("__TITLE__", html.escape(title)).replace("__FAMILY__", family))
    return page, bad


def self_test():
    template, modes = TEMPLATE.read_text(encoding="utf-8"), modes_of("claude")
    assert faults(template, "claude", modes) == []
    hits = lambda t, m=modes: faults(t, "claude", m)
    assert any("role code-string" in f for f in hits(template.replace("var(--code-string)", "var(--fg)")))
    assert any("colour claude-marigold" in f for f in hits(template.replace("var(--claude-marigold)", "var(--warning)")))
    assert any("literal colour" in f for f in hits(template.replace("color: var(--link)", "color: #da7758;", 1)))
    white = json.loads(json.dumps(modes)); white["dark"]["identities"]["claude-milk"]["hex"] = "#ffffff"
    assert any("pure white" in f for f in hits(template, white))
    print("self-test ok: an unused role, an unused colour, a literal colour and pure white are each caught")
    return 0


def main():
    args = Usage().parse_args()
    if args.self_test:
        return self_test()
    if not args.check and not args.family:
        Usage().error("give --family, --check or --self-test")
    bad = []
    for family in FAMILIES if args.check else [args.family]:
        page, found = build(family)
        bad += found
        if not args.check and not found:
            out = args.output or TEMPLATE.parent / f"dist/{family}.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(page, encoding="utf-8")
            print(f"{out} ({len(page) // 1024} KiB)")
    for f in bad:
        print(f"FAIL {f}")
    if args.check and not bad:
        print(f"theme demo covers every role and colour of {', '.join(FAMILIES)}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
