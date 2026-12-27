#!/usr/bin/env node

/**
 * Publish the workspace's non-private packages to npm in dependency order.
 *
 * Why this exists (replacing the old inline workflow node):
 *  - Packages are published in dependency order, not fs.readdirSync order,
 *    so a dependency is on the registry before its dependent is published.
 *  - `npm view` failures are only treated as "not published" for E404s;
 *    any other error aborts the run instead of triggering a doomed republish.
 *  - pnpm-publish-summary.json is rewritten after every successful publish
 *    (and again at exit), so packages that published before a failure still
 *    get their git tags and GitHub releases.
 */

import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export const SUMMARY_PATH = "pnpm-publish-summary.json";

const IN_REPO_DEP_FIELDS = ["dependencies", "optionalDependencies", "peerDependencies"];

/** Read every non-private package under `packagesDir`. */
export function readPackages(packagesDir = "packages") {
  const pkgs = [];
  for (const entry of fs.readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const manifestPath = path.join(packagesDir, entry.name, "package.json");
    if (!fs.existsSync(manifestPath)) continue;
    const pkg = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (pkg.private) continue;
    const depNames = new Set();
    for (const field of IN_REPO_DEP_FIELDS) {
      for (const name of Object.keys(pkg[field] ?? {})) depNames.add(name);
    }
    pkgs.push({ dir: entry.name, name: pkg.name, version: pkg.version, depNames });
  }
  return pkgs;
}

/**
 * Topologically order packages so every in-repo dependency is published
 * before its dependents. Ties keep the original (directory) order.
 * In-repo = dependency name matches another package in this set, regardless
 * of range (workspace: protocol or a plain semver like @abmex/ui-v2's
 * "@abmex/themes": "^1.0.0" must both order themes first).
 */
export function orderByDependencies(pkgs) {
  const inRepo = new Set(pkgs.map((p) => p.name));
  const index = new Map(pkgs.map((p, i) => [p.name, i]));
  const dependents = new Map(); // dependency name -> packages that depend on it
  const indegree = new Map();
  for (const pkg of pkgs) {
    const deps = [...pkg.depNames].filter((d) => inRepo.has(d));
    indegree.set(pkg.name, deps.length);
    for (const dep of deps) {
      if (!dependents.has(dep)) dependents.set(dep, []);
      dependents.get(dep).push(pkg.name);
    }
  }
  const queue = pkgs.filter((p) => (indegree.get(p.name) ?? 0) === 0).map((p) => p.name);
  const ordered = [];
  while (queue.length) {
    queue.sort((a, b) => index.get(a) - index.get(b));
    const name = queue.shift();
    ordered.push(pkgs[index.get(name)]);
    for (const dependent of dependents.get(name) ?? []) {
      const remaining = indegree.get(dependent) - 1;
      indegree.set(dependent, remaining);
      if (remaining === 0) queue.push(dependent);
    }
  }
  if (ordered.length !== pkgs.length) {
    const stuck = pkgs.filter((p) => !ordered.includes(p)).map((p) => p.name);
    throw new Error(`dependency cycle among workspace packages: ${stuck.join(", ")}`);
  }
  return ordered;
}

/** True when an npm error means "version not on the registry" (E404). */
export function isNotFoundError(error) {
  const text = [error?.message, error?.stderr, error?.stdout]
    .filter(Boolean)
    .join("\n");
  return /E404|ERR! Code E404|404 Not Found/i.test(text);
}

/**
 * Publish all publishable packages. A failing package aborts the run, but
 * the summary file always reflects everything published so far.
 * I/O is injectable for tests.
 */
export function publishWorkspace({
  registry,
  tag,
  cwd = process.cwd(),
  summaryPath = path.join(cwd, SUMMARY_PATH),
  viewPackageVersion = defaultViewPackageVersion,
  publishPackage = defaultPublishPackage,
  log = console.log,
} = {}) {
  const pkgs = orderByDependencies(readPackages(path.join(cwd, "packages")));
  const published = [];
  const writeSummary = () =>
    fs.writeFileSync(summaryPath, JSON.stringify({ publishedPackages: published }, null, 2));
  try {
    for (const pkg of pkgs) {
      let version = null;
      try {
        version = viewPackageVersion(pkg, registry);
      } catch (error) {
        if (!isNotFoundError(error)) throw error;
      }
      if (version) {
        log(`skip ${pkg.name}@${pkg.version} (already on registry)`);
        continue;
      }
      log(`publishing ${pkg.name}@${pkg.version}`);
      publishPackage(pkg, registry, tag);
      published.push({ name: pkg.name, version: pkg.version });
      writeSummary();
    }
    return published;
  } finally {
    writeSummary();
  }
}

function defaultViewPackageVersion(pkg, registry) {
  const out = execFileSync(
    "npm",
    ["view", `${pkg.name}@${pkg.version}`, "version", "--registry", registry],
    { stdio: "pipe", encoding: "utf8" }
  ).trim();
  return out || null;
}

function defaultPublishPackage(pkg, registry, tag) {
  execSync(
    `pnpm --filter "${pkg.name}" publish --no-git-checks --access public --tag "${tag}" --registry "${registry}"`,
    { stdio: "inherit" }
  );
}

const isMain = process.argv[1] && import.meta.url === `file://${path.resolve(process.argv[1])}`;
if (isMain) {
  const registry = process.env.REGISTRY_URL;
  const tag = process.env.DIST_TAG;
  if (!registry || !tag) {
    console.error("REGISTRY_URL and DIST_TAG must be set");
    process.exit(1);
  }
  try {
    publishWorkspace({ registry, tag });
  } catch (error) {
    console.error(error?.message ?? String(error));
    process.exit(1);
  }
}
