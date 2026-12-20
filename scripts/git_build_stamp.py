#!/usr/bin/env python3
"""git_build_stamp.py - org version build number and per-commit CHANGELOG line.

Org protocol (kb protocols/release/protocol-org-wide-branch-and-version-policy-development-and-main):
build = commit number N = `git rev-list --count HEAD` of the commit itself, written into
the project file in the same commit; npm carries it as SemVer build metadata (0.0.20+N).
Every commit also appends "N · <subject>" to CHANGELOG.md under the current task header.

Git includes files staged by pre-commit only, and the message is not known yet there,
so the CHANGELOG line is added by post-commit with one guarded `--amend` (same parent,
so N is unchanged). Standard library only (Windows, macOS, Linux).
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

PACKAGES = ["packages/themes", "packages/ui", "packages/ui-v2", "packages/ai"]
GUARD = "ABMEX_BUILD_STAMP_AMENDING"
VERSION = re.compile(r'("version"\s*:\s*")([^"+]+)(?:\+\d+)?(")')


def Usage():
    return """git_build_stamp.py -m|--mode pre-commit|post-commit|self-test [-r|--root <repo>] [-h|--help]

  pre-commit   write build N (= parent commit count + 1) into every package version as +N, stage it
  post-commit  set the real N (fixes amend), append "  - N · <subject>" to CHANGELOG.md, amend once
  self-test    check the version rewrite"""


def git(root, *args, raw=False, stdin=None):
    out = subprocess.run(["git", *args], cwd=root, check=True, capture_output=True, text=True, input=stdin).stdout
    return out if raw else out.strip()


def rewrite(root, rel, fn):
    """Apply fn to the indexed blob and to the working-tree file separately, so unrelated unstaged
    or partially staged edits to the same file are neither committed nor lost."""
    idx = git(root, "show", f":{rel}", raw=True)
    new = fn(idx)
    if new != idx:
        sha = git(root, "hash-object", "-w", "--stdin", stdin=new)
        git(root, "update-index", "--cacheinfo", f"100644,{sha},{rel}")
    f = root / rel
    old = f.read_text(encoding="utf-8")
    if fn(old) != old:
        f.write_text(fn(old), encoding="utf-8")


def stamp(text, n):
    return VERSION.sub(lambda m: f"{m[1]}{m[2]}+{n}{m[3]}", text, count=1)


def add_line(text, n, subject):
    """Append the commit line; an amend (same n as the last line) replaces that line."""
    lines = text.rstrip("\n").split("\n")
    if lines[-1].startswith(f"  - {n} · "):
        lines.pop()
    return "\n".join(lines) + f"\n  - {n} · {subject}\n"


def pre_commit(root):
    # N = parent count + 1. An amend adds no commit, so N is one too high there; post-commit corrects it.
    try:
        n = int(git(root, "rev-list", "--count", "HEAD")) + 1
    except subprocess.CalledProcessError:  # first commit of the repository
        n = 1
    restamp(root, n)
    return 0


def restamp(root, n):
    for pkg in PACKAGES:
        if (root / pkg / "package.json").is_file():
            rewrite(root, f"{pkg}/package.json", lambda t: stamp(t, n))


def post_commit(root):
    if os.environ.get(GUARD):
        return 0
    log = root / "CHANGELOG.md"
    if not log.is_file():
        return 0
    n = git(root, "rev-list", "--count", "HEAD")
    subject = git(root, "log", "-1", "--format=%s")
    restamp(root, n)  # n is the real commit number; fixes the amend case
    rewrite(root, "CHANGELOG.md", lambda t: add_line(t, n, subject))
    subprocess.run(["git", "commit", "--amend", "--no-edit", "--no-verify", "-q"], cwd=root, check=True,
                   env={**os.environ, GUARD: "1"})
    return 0


def self_test():
    assert stamp('{"name":"x","version": "0.0.20"}', 7) == '{"name":"x","version": "0.0.20+7"}'
    assert stamp('{"version":"0.0.20+6"}', 7) == '{"version":"0.0.20+7"}'
    assert stamp('{"version":"0.0.20-feat-x+6"}', 8) == '{"version":"0.0.20-feat-x+8"}'
    assert add_line("a\n  - 4 · x\n", 5, "y") == "a\n  - 4 · x\n  - 5 · y\n"
    assert add_line("a\n  - 5 · x\n", 5, "y") == "a\n  - 5 · y\n"
    print("self-test ok")
    return 0


def main(argv=None):
    p = argparse.ArgumentParser(add_help=False, usage=Usage())
    p.add_argument("-m", "--mode", choices=["pre-commit", "post-commit", "self-test"])
    p.add_argument("-r", "--root", default=None)
    p.add_argument("-h", "--help", action="store_true")
    a = p.parse_args(argv)
    if a.help or not a.mode:
        print(Usage())
        return 0 if a.help else 2
    if a.mode == "self-test":
        return self_test()
    root = Path(a.root or git(Path.cwd(), "rev-parse", "--show-toplevel"))
    return pre_commit(root) if a.mode == "pre-commit" else post_commit(root)


if __name__ == "__main__":
    sys.exit(main())
