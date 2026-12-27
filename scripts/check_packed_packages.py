#!/usr/bin/env python3
"""check_packed_packages.py - check what npm would actually serve for @abmex/themes and @abmex/ui-v2.

Every other gate tests ui-v2 against packages/themes/src through aliases, so none of them saw
@abmex/ui-v2@0.19.0 ship depending on a themes release without its CSS. This packs both
packages (pnpm pack, as publish does) and fails when:
  1. ui-v2's packed @abmex/themes range does not name the packed themes version;
  2. a @abmex/themes/<path> that ui-v2 imports does not resolve, through the packed themes
     exports map, to a file inside the packed themes;
  3. a CSS file under packages/themes/src/{phosphor,cev,claude} has no counterpart in the packed dist
     (consumers load these themselves, e.g. phosphor/react-aria.tailwind.css).
Run after `pnpm build`. Standard library only.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

IMPORT = re.compile(r"""['"]@abmex/themes(/[\w./-]+)?(?:\?[\w=&-]*)?['"]""")


def Usage():
    return """check_packed_packages.py [-t|--themes-tarball <path>] [-r|--root <repo>] [-s|--self-test] [-h|--help]

  -t, --themes-tarball <path>  check ui-v2 against this themes tarball instead of packing one
                               (e.g. a release from the registry, to prove a known gap)
  -r, --root <repo>            repository root (default: this script's parent directory)
  -s, --self-test              check the export resolver only
Exit 0 when every check passes, 1 with one line per failure."""


def pack(root, pkg, dest):
    pnpm = shutil.which("pnpm") or sys.exit("ERROR pnpm not found")
    subprocess.run([pnpm, "--filter", pkg, "pack", "--pack-destination", str(dest)], cwd=root, check=True,
                   capture_output=True)
    name = pkg.replace("@", "").replace("/", "-")
    return next(dest.glob(f"{name}-*.tgz"))


def read_tarball(path):
    with tarfile.open(path) as tar:
        names = {m.name.removeprefix("package/") for m in tar.getmembers() if m.isfile()}
        manifest = json.load(tar.extractfile("package/package.json"))
    return manifest, names


def resolve(exports, subpath):
    """Target file of './<subpath>' in an exports map, or None. Handles one '*' per key."""
    key = "." + subpath
    for k, v in exports.items():
        target = v.get("import") or v.get("default") if isinstance(v, dict) else v
        if not isinstance(target, str):
            continue
        if k == key:
            return target.removeprefix("./")
        if "*" in k:
            head, tail = k.split("*", 1)
            if key.startswith(head) and key.endswith(tail) and len(key) >= len(head) + len(tail):
                star = key[len(head):len(key) - len(tail)]
                return target.replace("*", star).removeprefix("./")
    return None


def check(root, themes_tarball=None):
    failures = []
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        themes_tgz = Path(themes_tarball) if themes_tarball else pack(root, "@abmex/themes", tmp)
        themes, themes_files = read_tarball(themes_tgz)
        uiv2, _ = read_tarball(pack(root, "@abmex/ui-v2", tmp))

    want = "^" + themes["version"].split("+")[0]
    got = (uiv2.get("dependencies") or {}).get("@abmex/themes", "")
    if got.split("+")[0] != want:
        failures.append(f"ui-v2 {uiv2['version']} depends on @abmex/themes {got!r}; the packed themes is "
                        f"{themes['version']}, so the range must be {want!r}")

    exports = themes.get("exports") or {}
    for src in sorted((root / "packages/ui-v2/src").rglob("*.ts*")):
        for m in IMPORT.finditer(src.read_text(encoding="utf-8")):
            sub = m.group(1) or ""
            target = resolve(exports, sub)
            if target is None or target not in themes_files:
                failures.append(f"{src.relative_to(root)} imports @abmex/themes{sub}, which the packed themes "
                                f"{themes['version']} {'does not export' if target is None else 'lacks: ' + target}")

    for css in sorted((root / "packages/themes/src").rglob("*.css")):
        rel = css.relative_to(root / "packages/themes/src").as_posix()
        if rel.split("/")[0] in ("phosphor", "cev", "claude") and "/build/" not in f"/{rel}" and f"dist/{rel}" not in themes_files:
            failures.append(f"packed themes {themes['version']} lacks dist/{rel} (source packages/themes/src/{rel})")

    for f in dict.fromkeys(failures):
        print(f"FAIL {f}")
    print(f"checked themes {themes['version']} and ui-v2 {uiv2['version']}: {len(failures)} failure(s)")
    return 1 if failures else 0


def self_test():
    ex = {".": {"import": "./dist/index.js"}, "./phosphor/*": "./dist/phosphor/*", "./styles.css": "./dist/s.css"}
    assert resolve(ex, "") == "dist/index.js"
    assert resolve(ex, "/phosphor/scale.css") == "dist/phosphor/scale.css"
    assert resolve(ex, "/styles.css") == "dist/s.css"
    assert resolve(ex, "/cev/cev.tokens.css") is None
    print("self-test ok")
    return 0


def main(argv=None):
    p = argparse.ArgumentParser(add_help=False, usage=Usage())
    p.add_argument("-t", "--themes-tarball")
    p.add_argument("-r", "--root", default=str(Path(__file__).resolve().parent.parent))
    p.add_argument("-s", "--self-test", action="store_true")
    p.add_argument("-h", "--help", action="store_true")
    a = p.parse_args(argv)
    if a.help:
        print(Usage())
        return 0
    return self_test() if a.self_test else check(Path(a.root), a.themes_tarball)


if __name__ == "__main__":
    sys.exit(main())
