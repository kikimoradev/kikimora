import { spawn } from "node:child_process";
import { chmod, readdir, readFile, writeFile } from "node:fs/promises";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTempDir, removeTempDir } from "./helpers.js";

const dockerfilePath = fileURLToPath(new URL("../Dockerfile", import.meta.url));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

interface HealthCheck {
  timeoutMs: number;
  command: string;
}

function durationMs(value: string): number {
  const match = /^(\d+)(ms|s|m)$/.exec(value);
  if (match === null) throw new Error(`Unsupported duration "${value}".`);
  const amount = Number(match[1]);
  if (match[2] === "ms") return amount;
  return match[2] === "s" ? amount * 1000 : amount * 60_000;
}

async function readHealthCheck(): Promise<HealthCheck> {
  const dockerfile = (await readFile(dockerfilePath, "utf8")).replace(/\\\r?\n\s*/g, " ");
  const instruction = /^HEALTHCHECK\s+(.*)$/m.exec(dockerfile)?.[1];
  if (instruction === undefined) throw new Error("The Dockerfile has no HEALTHCHECK.");
  const [options = "", command] = instruction.split(/\s+CMD\s+/);
  if (command === undefined) throw new Error("The HEALTHCHECK has no CMD.");
  const timeout = /--timeout=(\S+)/.exec(options)?.[1] ?? "30s";
  return { timeoutMs: durationMs(timeout), command: command.trim() };
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

async function waitUntilGone(pid: number, ms: number): Promise<boolean> {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    if (!isAlive(pid)) return true;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return !isAlive(pid);
}

async function readPid(file: string, ms: number): Promise<number> {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    const content = await readFile(file, "utf8").catch(() => "");
    const pid = Number.parseInt(content, 10);
    if (Number.isInteger(pid) && pid > 0) return pid;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error("The stub kikimora never started.");
}

interface ProbeRun {
  endedOnItsOwn: boolean;
  code: number | null;
  elapsedMs: number;
}

function runProbeLikeDocker(
  command: string,
  timeoutMs: number,
  env: NodeJS.ProcessEnv,
): Promise<ProbeRun> {
  const started = Date.now();
  const probe = spawn("/bin/sh", ["-c", command], { env, stdio: "ignore" });
  return new Promise((resolve) => {
    let endedOnItsOwn = true;
    const timer = setTimeout(() => {
      endedOnItsOwn = false;
      probe.kill("SIGKILL");
    }, timeoutMs);
    probe.once("close", (code) => {
      clearTimeout(timer);
      resolve({ endedOnItsOwn, code, elapsedMs: Date.now() - started });
    });
  });
}

describe.runIf(process.platform === "linux")("the health check of the image", () => {
  let dir: string;
  let hungPid: number | undefined;

  beforeEach(async () => {
    dir = await createTempDir();
    hungPid = undefined;
  });

  afterEach(async () => {
    if (hungPid !== undefined && isAlive(hungPid)) process.kill(hungPid, "SIGKILL");
    await removeTempDir(dir);
  });

  it("ends within its timeout and leaves no kikimora status process behind when status hangs", async () => {
    const { timeoutMs, command } = await readHealthCheck();
    const pidFile = join(dir, "status.pid");
    const stub = join(dir, "kikimora");
    await writeFile(stub, `#!/bin/sh\necho $$ > "${pidFile}"\nexec sleep 600\n`, "utf8");
    await chmod(stub, 0o755);
    const env = { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH ?? ""}` };

    const run = runProbeLikeDocker(command, timeoutMs, env);
    hungPid = await readPid(pidFile, 5_000);
    const result = await run;
    const statusGone = await waitUntilGone(hungPid, 2_000);

    expect(
      statusGone,
      `"${command}" left its hung kikimora status process (pid ${String(hungPid)}) running after Docker killed the probe at the ${String(timeoutMs)} ms timeout, so a new one piles up at every interval`,
    ).toBe(true);
    expect(
      result.endedOnItsOwn,
      `"${command}" was still running when Docker's ${String(timeoutMs)} ms timeout hit`,
    ).toBe(true);
    expect(result.code).not.toBe(0);
  }, 30_000);
});

const PINNED_TOOLS = ["CLAUDE_CODE_VERSION", "PLAYWRIGHT_MCP_VERSION"] as const;

async function readPinnedVersions(): Promise<Record<string, string[]>> {
  const dockerfile = await readFile(dockerfilePath, "utf8");
  const versions: Record<string, string[]> = {};
  for (const name of PINNED_TOOLS) {
    versions[name] = [
      ...dockerfile.matchAll(new RegExp(`^ARG ${name}=(\\S*)$`, "gm")),
    ].map((match) => match[1] ?? "");
  }
  return versions;
}

async function filesThatMustNotPinVersions(): Promise<string[]> {
  const docs = (await readdir(join(repoRoot, "docs")))
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => `docs/${name}`);
  return ["docker-compose.yml", "README.md", "CONTRIBUTING.md", ...docs];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

describe("the pinned tool versions", () => {
  it("pins each tool once, with an ARG of an exact version in the Dockerfile", async () => {
    const versions = await readPinnedVersions();

    for (const name of PINNED_TOOLS) {
      expect(
        versions[name],
        `the Dockerfile needs exactly one "ARG ${name}=<version>"`,
      ).toHaveLength(1);
      expect(versions[name]?.[0], `ARG ${name} must name an exact version`).toMatch(
        /^\d+\.\d+\.\d+$/,
      );
    }
  });

  it("keeps every version out of docker-compose.yml and the documentation", async () => {
    const versions = await readPinnedVersions();
    const patterns = [
      /@anthropic-ai\/claude-code@\d/,
      /@playwright\/mcp@\d/,
      /CLAUDE_CODE_VERSION:-/,
      /CLAUDE_CODE_VERSION=\d/,
      /PLAYWRIGHT_MCP_VERSION=\d/,
      ...Object.values(versions)
        .flat()
        .map(
          (version) => new RegExp(`(?<![\\d.])${escapeRegExp(version)}(?![\\d.]*\\d)`),
        ),
    ];
    const repeats: string[] = [];
    for (const file of await filesThatMustNotPinVersions()) {
      const lines = (await readFile(join(repoRoot, file), "utf8")).split(/\r?\n/);
      lines.forEach((line, index) => {
        if (patterns.some((pattern) => pattern.test(line))) {
          repeats.push(`${file}:${String(index + 1)}: ${line.trim()}`);
        }
      });
    }

    expect(
      repeats,
      `these lines repeat a pinned tool version; change it only in ARG CLAUDE_CODE_VERSION or ARG PLAYWRIGHT_MCP_VERSION of the Dockerfile:\n${repeats.join("\n")}`,
    ).toEqual([]);
  });
});
