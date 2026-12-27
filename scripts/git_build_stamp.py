#!/usr/bin/env python3
"""git_build_stamp.py - org version build number and per-commit CHANGELOG line.

Org protocol (kb protocols/release/protocol-org-wide-branch-and-version-policy-development-and-main):
build = commit number N = `git rev-list --count HEAD` of the commit itself, written into
the project file in the same commit; npm carries it as SemVer build metadata (0.0.20+N).
Every commit also appends "N · <subject>" to CHANGELOG.md under the current task header.

Git includes files staged by pre-commit only, and the message is not known yet there,
so the CHANGELOG line is added by post-commit, which rewrites HEAD once from an isolated
index (same parent, so N is unchanged). Standard library only (Windows, macOS, Linux).
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

# packages/ui is frozen (owner, 2026-12-08): its version never moves again.
PACKAGES = ["packages/themes", "packages/ui-v2", "packages/ai", "packages/search"]
VERSION = re.compile(r'("version"\s*:\s*")([^"+]+)(?:\+\d+)?(")')


def Usage():
    return """git_build_stamp.py -m|--mode pre-commit|post-commit|self-test [-r|--root <repo>] [-h|--help]

  pre-commit   write build N (= parent commit count + 1) into every package version as +N, stage it
  post-commit  set the real N (fixes amend), append "  - N · <subject>" to CHANGELOG.md, rewrite HEAD once
  self-test    check the version rewrite"""


def git(root, *args, raw=False, stdin=None, env=None):
    out = subprocess.run(["git", *args], cwd=root, check=True, capture_output=True, text=True, input=stdin,
                         env=env).stdout
    return out if raw else out.strip()


def blob(root, text):
    return git(root, "hash-object", "-w", "--stdin", stdin=text)


def edit_worktree(root, rel, fn):
    """Edit the working-tree file only where fn changes it, so unrelated unstaged edits survive."""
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


def stamp_edits(root, n):
    return [(f"{pkg}/package.json", lambda t: stamp(t, n)) for pkg in PACKAGES if (root / pkg / "package.json").is_file()]


def pre_commit(root):
    # N = parent count + 1. An amend adds no commit, so N is one too high there; post-commit corrects it.
    try:
        n = int(git(root, "rev-list", "--count", "HEAD")) + 1
    except subprocess.CalledProcessError:  # first commit of the repository
        n = 1
    for rel, fn in stamp_edits(root, n):  # the hook's index: stamp the staged blob, not the working tree
        sha = blob(root, fn(git(root, "show", f":{rel}", raw=True)))
        git(root, "update-index", "--cacheinfo", f"100644,{sha},{rel}")
        edit_worktree(root, rel, fn)
    return 0


def post_commit(root):
    """Re-stamp with the real N and add the CHANGELOG line by rewriting HEAD from an isolated index
    (HEAD + these edits only), so other staged changes, e.g. excluded by `git commit -- <path>`, stay staged."""
    if not (root / "CHANGELOG.md").is_file():
        return 0
    n = git(root, "rev-list", "--count", "HEAD")
    subject = git(root, "log", "-1", "--format=%s")
    edits = stamp_edits(root, n) + [("CHANGELOG.md", lambda t: add_line(t, n, subject))]
    tmp = root / git(root, "rev-parse", "--git-path", "build-stamp-index")
    env = {**os.environ, "GIT_INDEX_FILE": str(tmp)}
    try:
        git(root, "read-tree", "HEAD", env=env)
        for rel, fn in edits:
            sha = blob(root, fn(git(root, "show", f"HEAD:{rel}", raw=True)))
            git(root, "update-index", "--cacheinfo", f"100644,{sha},{rel}", env=env)
            git(root, "update-index", "--cacheinfo", f"100644,{sha},{rel}")  # real index follows the new HEAD
            edit_worktree(root, rel, fn)
        tree = git(root, "write-tree", env=env)
    finally:
        tmp.unlink(missing_ok=True)
    meta = git(root, "log", "-1", "--format=%an%x00%ae%x00%aI%x00%cn%x00%ce").split("\0")
    cenv = {**os.environ, "GIT_AUTHOR_NAME": meta[0], "GIT_AUTHOR_EMAIL": meta[1], "GIT_AUTHOR_DATE": meta[2],
            "GIT_COMMITTER_NAME": meta[3], "GIT_COMMITTER_EMAIL": meta[4]}
    parents = [x for p in git(root, "rev-list", "--parents", "-n1", "HEAD").split()[1:] for x in ("-p", p)]
    new = git(root, "commit-tree", tree, *parents, stdin=git(root, "log", "-1", "--format=%B", raw=True), env=cenv)
    git(root, "update-ref", "-m", "commit (amend): build stamp", "HEAD", new)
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
