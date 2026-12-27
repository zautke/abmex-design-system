#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""storybook_release.py - a release ships only when the served Storybook shows the same sources.

Packages used to be published while the Storybook on adagio stayed at an older build. This script
fingerprints everything the Storybook is built from, deploys that build, checks what the live site
really serves, and records the result in apps/storybook/storybook-release.json (the receipt, which
is committed). CI cannot reach the LAN, so it checks the receipt: a source change without a new
deployment leaves the receipt stale and the check fails. Standard library only.
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

APP = "apps/storybook"
RECEIPT = f"{APP}/storybook-release.json"
STATIC = f"{APP}/storybook-static"
# Everything a Storybook build reads: package sources, the app, the documents it renders, the lockfile.
INPUTS = ["packages/ui/src", "packages/ui-v2/src", "packages/ai/src", "packages/themes/src", APP,
          "docs/governance", "docs/decisions", "pnpm-lock.yaml"]


def Usage():
    return """storybook_release.py -c | -d | -v | -s  [-r <repo>] [-x <docker context>] [-h]

  -c, --check           offline: fail when the committed receipt does not match the sources (CI, publish)
  -d, --deploy          build, deploy to adagio, verify the live site, write the receipt; commit it after
  -v, --verify          compare the live site with the current sources; changes nothing
  -s, --self-test       check the fingerprint rules
  -r, --root <repo>     repository root (default: this script's parent directory)
  -x, --context <name>  docker context for --deploy (default: ABMEX_STORYBOOK_DOCKER_CONTEXT in
                        apps/storybook/.env; on adagio itself: desktop-linux)
Exit 0 on success, 1 with the reason."""


def run(root, *args, cwd=None):
    return subprocess.run(args, cwd=cwd or root, check=True, capture_output=True, text=True).stdout


def counts(path):
    """Unit tests and the receipt itself do not change what the Storybook shows."""
    return path != RECEIPT and not path.endswith((".test.ts", ".test.tsx"))


def digest(listing):
    """sha256 over `git ls-files -s` lines: '<mode> <blob> <stage>\\t<path>'."""
    return hashlib.sha256("\n".join(sorted(line for line in listing.splitlines() if counts(line.split("\t", 1)[1]))).encode()).hexdigest()


def fingerprint(root):
    return digest(run(root, "git", "-c", "core.quotepath=off", "ls-files", "-s", "--", *INPUTS))


def dirty(root):
    lines = run(root, "git", "status", "--porcelain", "--untracked-files=all", "--", *INPUTS).splitlines()
    return [line for line in lines if counts(line[3:])]


def env(root):
    pairs = (line.split("=", 1) for line in (root / APP / ".env").read_text(encoding="utf-8").splitlines()
             if "=" in line and not line.lstrip().startswith("#"))
    return {key.strip(): value.strip() for key, value in pairs}


def fetch(url):
    # The query string keeps a cache between here and nginx from answering with the previous build.
    with urllib.request.urlopen(f"{url}?t={time.time_ns()}", timeout=20) as response:
        return response.read()


def live_problem(url, want, index=None):
    """Why the live site is not this build, or None."""
    try:
        live = json.loads(fetch(f"{url}/storybook-release.json"))
        served = fetch(f"{url}/index.json")
    except (urllib.error.URLError, TimeoutError, ValueError) as error:
        return f"{url} does not serve a stamped Storybook: {error}"
    if live.get("fingerprint") != want:
        return f"{url} serves other sources (commit {live.get('commit', '?')[:8]}, version {live.get('version', '?')})"
    if index is not None and served != index:
        return f"{url}/index.json differs from the build just deployed"
    return None


def check(root):
    path = root / RECEIPT
    receipt = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    if receipt.get("fingerprint") == fingerprint(root):
        print(f"storybook receipt is current: {receipt['stories']} stories, verified {receipt['verifiedAt']}")
        return 0
    print(f"FAIL {RECEIPT} is {'stale' if receipt else 'missing'}: the served Storybook does not show these sources.\n"
          "A release needs the Storybook step first. Delegate it to the storybook-curator agent, or run\n"
          "  uv run --script scripts/storybook_release.py --deploy\n"
          "and commit the receipt. Never edit the receipt by hand.", file=sys.stderr)
    return 1


def compose_up(root, context):
    """Build and start the container. The image comes from a public registry, so a configured
    credential helper that is not installed (Docker fails on it) is left out for this one call."""
    home = Path(os.environ.get("DOCKER_CONFIG") or Path.home() / ".docker")
    conf = json.loads((home / "config.json").read_text(encoding="utf-8")) if (home / "config.json").exists() else {}
    store = conf.get("credsStore")
    command = ["docker", "--context", context, "compose", "up", "-d", "--build"]
    if not store or shutil.which(f"docker-credential-{store}"):
        return subprocess.run(command, cwd=root / APP).returncode
    with tempfile.TemporaryDirectory() as temporary:
        for name in ("contexts", "cli-plugins", "buildx"):
            if (home / name).exists():
                os.symlink(home / name, Path(temporary) / name)
        del conf["credsStore"]
        (Path(temporary) / "config.json").write_text(json.dumps(conf), encoding="utf-8")
        return subprocess.run(command, cwd=root / APP, env={**os.environ, "DOCKER_CONFIG": temporary}).returncode


def deploy(root, context):
    changes = dirty(root)
    if changes:
        print("FAIL commit these first; the receipt must describe committed sources:\n" + "\n".join(changes), file=sys.stderr)
        return 1
    conf = env(root)
    url, context = conf["ABMEX_STORYBOOK_URL"], context or conf["ABMEX_STORYBOOK_DOCKER_CONTEXT"]
    want = fingerprint(root)
    if subprocess.run(["pnpm", "build-storybook"], cwd=root, shell=sys.platform == "win32").returncode:
        print("FAIL the Storybook did not build; its error is above", file=sys.stderr)
        return 1
    if dirty(root) or fingerprint(root) != want:
        print("FAIL the sources changed while the Storybook was building", file=sys.stderr)
        return 1
    index = (root / STATIC / "index.json").read_bytes()
    stamp = {
        "fingerprint": want,
        "version": json.loads((root / "packages/ui-v2/package.json").read_text(encoding="utf-8"))["version"],
        "commit": run(root, "git", "rev-parse", "HEAD").strip(),
        "stories": sum(entry["type"] == "story" for entry in json.loads(index)["entries"].values()),
    }
    (root / STATIC / "storybook-release.json").write_text(json.dumps(stamp, indent=2) + "\n", encoding="utf-8")
    if compose_up(root, context):
        print(f"FAIL docker compose on context {context}; its error is above. The live site was not verified.", file=sys.stderr)
        return 1
    problem = "not checked"
    for _ in range(12):
        problem = live_problem(url, want, index)
        if not problem:
            break
        time.sleep(5)
    if problem:
        print(f"FAIL {problem}", file=sys.stderr)
        return 1
    receipt = {**stamp, "url": url, "verifiedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
    (root / RECEIPT).write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(f"live and verified: {url} ({stamp['stories']} stories). Commit {RECEIPT}.")
    return 0


def verify(root):
    problem = live_problem(env(root)["ABMEX_STORYBOOK_URL"], fingerprint(root))
    print(f"FAIL {problem}" if problem else "the live Storybook shows these sources", file=sys.stderr if problem else sys.stdout)
    return 1 if problem else 0


def self_test():
    story = "100644 aaa 0\tpackages/ui/src/Button.stories.tsx"
    base = digest(story)
    assert digest(story.replace("aaa", "bbb")) != base, "an edited story changes the fingerprint"
    assert digest(f"{story}\n100644 ccc 0\tpackages/ui/src/New.tsx") != base, "a new component changes it"
    assert digest(f"{story}\n100644 ccc 0\t{RECEIPT}") == base, "the receipt does not"
    assert digest(f"{story}\n100644 ccc 0\tpackages/ui-v2/src/Button.test.tsx") == base, "a unit test does not"
    print("self-test ok")
    return 0


def main(argv=None):
    p = argparse.ArgumentParser(add_help=False, usage=Usage())
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("-c", "--check", action="store_true")
    mode.add_argument("-d", "--deploy", action="store_true")
    mode.add_argument("-v", "--verify", action="store_true")
    mode.add_argument("-s", "--self-test", action="store_true")
    p.add_argument("-r", "--root", default=str(Path(__file__).resolve().parent.parent))
    p.add_argument("-x", "--context")
    p.add_argument("-h", "--help", action="store_true")
    a = p.parse_args(argv)
    root = Path(a.root).resolve()
    if a.check:
        return check(root)
    if a.deploy:
        return deploy(root, a.context)
    if a.verify:
        return verify(root)
    if a.self_test:
        return self_test()
    print(Usage())
    return 0 if a.help else 2


if __name__ == "__main__":
    sys.exit(main())
