import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTempDir, removeTempDir } from "./helpers.js";

const scriptPath = fileURLToPath(
  new URL("../scripts/release-notes.mjs", import.meta.url),
);
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

const CHANGELOG = `# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

## [1.2.0] - 2027-01-10

### Changed

- The middle release changed one thing.

### Fixed

- The middle release fixed another.

## [1.1.0] - 2027-01-05

## [1.0.0] - 2027-01-01

### Added

- The first release.
`;

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

function releaseNotes(cwd: string, ...args: string[]): Run {
  const run = spawnSync(process.execPath, [scriptPath, ...args], {
    cwd,
    encoding: "utf8",
  });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
}

describe("scripts/release-notes.mjs", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await createTempDir();
    await writeFile(join(dir, "CHANGELOG.md"), CHANGELOG, "utf8");
  });

  afterEach(async () => {
    await removeTempDir(dir);
  });

  it("prints the body of a section in the middle of the file, up to the next section", () => {
    const run = releaseNotes(dir, "1.2.0");

    expect(run.status).toBe(0);
    expect(run.stdout).toBe(
      "### Changed\n\n- The middle release changed one thing.\n\n### Fixed\n\n- The middle release fixed another.\n",
    );
  });

  it("prints the body of the last section of the file", () => {
    const run = releaseNotes(dir, "1.0.0");

    expect(run.status).toBe(0);
    expect(run.stdout).toBe("### Added\n\n- The first release.\n");
  });

  it("prints nothing and fails when the file has no section of the version", () => {
    const run = releaseNotes(dir, "9.9.9");

    expect(run.status).not.toBe(0);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain("## [9.9.9]");
  });

  it("prints nothing and fails when the section of the version is empty", () => {
    const run = releaseNotes(dir, "1.1.0");

    expect(run.status).not.toBe(0);
    expect(run.stdout).toBe("");
    expect(run.stderr).toContain("empty");
  });

  it("does not take a version that only starts like another one", () => {
    const run = releaseNotes(dir, "1.2");

    expect(run.status).not.toBe(0);
    expect(run.stdout).toBe("");
  });

  it("fails without a version", () => {
    const run = releaseNotes(dir);

    expect(run.status).not.toBe(0);
    expect(run.stdout).toBe("");
  });

  it("reads the latest released section of the CHANGELOG.md of the repository", async () => {
    const changelog = await readFile(join(repoRoot, "CHANGELOG.md"), "utf8");
    const versions = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map(
      (match) => match[1] ?? "",
    );

    expect(versions.length).toBeGreaterThan(0);
    const latest = releaseNotes(repoRoot, versions[0] ?? "");
    expect(latest.status).toBe(0);
    expect(latest.stdout).toMatch(/^### /);
    expect(latest.stdout).not.toContain("## [");
  });
});
