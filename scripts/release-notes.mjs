import { readFileSync } from "node:fs";

const version = process.argv[2];
if (version === undefined || version === "") {
  console.error("Usage: node scripts/release-notes.mjs <version>");
  process.exit(2);
}

const lines = readFileSync("CHANGELOG.md", "utf8").split(/\r?\n/);
const heading = `## [${version}]`;
const start = lines.findIndex(
  (line) => line === heading || line.startsWith(`${heading} `),
);
if (start === -1) {
  console.error(`CHANGELOG.md has no "${heading}" section.`);
  process.exit(1);
}

const rest = lines.slice(start + 1);
const next = rest.findIndex((line) => line.startsWith("## "));
const notes = (next === -1 ? rest : rest.slice(0, next)).join("\n").trim();
if (notes === "") {
  console.error(`The "${heading}" section of CHANGELOG.md is empty.`);
  process.exit(1);
}

process.stdout.write(`${notes}\n`);
