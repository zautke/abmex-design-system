import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  orderByDependencies,
  publishWorkspace,
  readPackages,
  isNotFoundError,
} from "../scripts/publish-workspace.mjs";

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "publish-workspace-"));
  const pkgs = {
    themes: { name: "@abmex/themes", version: "0.19.0", dependencies: { "tw-animate-css": "1.4.0" } },
    ui: { name: "@abmex/ui", version: "0.19.0", dependencies: { "@abmex/themes": "workspace:^" } },
    "ui-v2": { name: "@abmex/ui-v2", version: "0.19.0", dependencies: { "@abmex/themes": "^1.0.0" } },
    ai: { name: "@abmex/ai", version: "0.1.0", dependencies: { hono: "4.13.13" } },
  };
  for (const [dir, pkg] of Object.entries(pkgs)) {
    fs.mkdirSync(path.join(root, "packages", dir), { recursive: true });
    fs.writeFileSync(path.join(root, "packages", dir, "package.json"), JSON.stringify(pkg));
  }
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

test("orderByDependencies publishes themes before its dependents", (t) => {
  const root = fixture(t);
  const ordered = orderByDependencies(readPackages(path.join(root, "packages"))).map((p) => p.name);
  assert.ok(ordered.indexOf("@abmex/themes") < ordered.indexOf("@abmex/ui"));
  // ui-v2 depends on themes via a plain semver range, not workspace: — still must come after.
  assert.ok(ordered.indexOf("@abmex/themes") < ordered.indexOf("@abmex/ui-v2"));
});

test("orderByDependencies throws on dependency cycles", () => {
  const a = { name: "a", depNames: new Set(["b"]) };
  const b = { name: "b", depNames: new Set(["a"]) };
  assert.throws(() => orderByDependencies([a, b]), /cycle/i);
});

test("summary records packages published before a later failure", (t) => {
  const root = fixture(t);
  const summaryPath = path.join(root, "pnpm-publish-summary.json");
  assert.throws(
    () =>
      publishWorkspace({
        cwd: root,
        registry: "https://registry.npmjs.org",
        tag: "latest",
        summaryPath,
        viewPackageVersion: () => {
          throw Object.assign(new Error("npm error code E404\n404 no matching version"), { stderr: "E404" });
        },
        publishPackage: (pkg) => {
          if (pkg.name === "@abmex/ui") throw new Error("network exploded mid-run");
        },
        log: () => {},
      }),
    /network exploded/,
  );
  const summary = JSON.parse(fs.readFileSync(summaryPath, "utf8"));
  // Everything published before the ui failure must survive in the summary.
  assert.deepEqual(
    summary.publishedPackages.map((p) => p.name).sort(),
    ["@abmex/ai", "@abmex/themes"],
  );
});

test("registry view failure that is not E404 aborts before publishing", (t) => {
  const root = fixture(t);
  const summaryPath = path.join(root, "pnpm-publish-summary.json");
  const publishCalls = [];
  assert.throws(
    () =>
      publishWorkspace({
        cwd: root,
        registry: "https://registry.npmjs.org",
        tag: "latest",
        summaryPath,
        viewPackageVersion: () => {
          throw Object.assign(new Error("read ECONNRESET"), { stderr: "read ECONNRESET" });
        },
        publishPackage: (pkg) => publishCalls.push(pkg.name),
        log: () => {},
      }),
    /ECONNRESET/,
  );
  assert.deepEqual(publishCalls, []);
  // Summary still exists (empty) so the release step can inspect it.
  assert.deepEqual(JSON.parse(fs.readFileSync(summaryPath, "utf8")).publishedPackages, []);
});

test("isNotFoundError only matches E404-style errors", () => {
  assert.equal(isNotFoundError(new Error("npm error code E404\nnpm error 404")), true);
  assert.equal(isNotFoundError(Object.assign(new Error("boom"), { stderr: "npm error code ETIMEDOUT" })), false);
  assert.equal(isNotFoundError(new Error("registry returned 500")), false);
});

test("successful run publishes in order and writes the full summary", (t) => {
  const root = fixture(t);
  const summaryPath = path.join(root, "pnpm-publish-summary.json");
  const order = [];
  publishWorkspace({
    cwd: root,
    registry: "https://registry.npmjs.org",
    tag: "latest",
    summaryPath,
    viewPackageVersion: () => {
      throw Object.assign(new Error("E404"), { stderr: "E404" });
    },
    publishPackage: (pkg) => order.push(pkg.name),
    log: () => {},
  });
  assert.ok(order.indexOf("@abmex/themes") < order.indexOf("@abmex/ui"));
  assert.ok(order.indexOf("@abmex/themes") < order.indexOf("@abmex/ui-v2"));
  assert.equal(JSON.parse(fs.readFileSync(summaryPath, "utf8")).publishedPackages.length, 4);
});
