import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const workflowsDir = fileURLToPath(new URL("../.github/workflows", import.meta.url));

const outsidePullRequests =
  /github\.event_name\s*(?:!=\s*'pull_request'|==\s*'(?:push|schedule|workflow_dispatch)')/;

function blocksIn(text: string, indent: string): Map<string, string> {
  const blocks = new Map<string, string>();
  const header = new RegExp(`^${indent}([\\w-]+):`);
  let current: string | undefined;
  for (const line of text.split(/\r?\n/)) {
    const name = header.exec(line)?.[1];
    if (name !== undefined) current = name;
    if (current !== undefined)
      blocks.set(current, `${blocks.get(current) ?? ""}${line}\n`);
  }
  return blocks;
}

function macosArmLabels(job: string): string[] {
  return (job.match(/\bmacos-[\w.-]+/g) ?? []).filter(
    (label) => !label.endsWith("-intel"),
  );
}

async function macosArmJobsOfPullRequests(): Promise<string[]> {
  const found: string[] = [];
  for (const file of (await readdir(workflowsDir)).filter((name) =>
    /\.ya?ml$/.test(name),
  )) {
    const workflow = blocksIn(await readFile(join(workflowsDir, file), "utf8"), "");
    const triggers = workflow.get("on");
    const jobs = workflow.get("jobs");
    if (triggers === undefined || jobs === undefined) {
      throw new Error(`${file} has no triggers or no jobs.`);
    }
    if (!/\bpull_request\b/.test(triggers)) continue;
    for (const [name, job] of blocksIn(jobs, "  ")) {
      const condition = /^ {4}if:.*$/m.exec(job)?.[0] ?? "";
      if (outsidePullRequests.test(condition)) continue;
      for (const label of macosArmLabels(job)) found.push(`${file}: ${name} on ${label}`);
    }
  }
  return found;
}

describe("workflows", () => {
  it("keeps a pull request from waiting for a hosted macOS arm64 machine, which GitHub may never assign", async () => {
    expect(await macosArmJobsOfPullRequests()).toEqual([]);
  });
});
