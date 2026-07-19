#!/usr/bin/env node

import { lstatSync, readdirSync, readFileSync, readlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";

const scopeOrder = new Map([
  ["working-tree", 0],
  ["history", 1],
]);

const prunedDirectoryNames = [
  ".git",
  "node_modules",
  ".next",
  "dist",
  "coverage",
  "playwright-report",
  "test-results",
].map((name) => Buffer.from(name));

const ignoredTreeNames = [".tekmerion", "artifacts"].map((name) =>
  Buffer.from(name),
);

const ignoredFileSuffixes = [".key", ".pem", ".p12", ".pfx"].map(
  (suffix) => Buffer.from(suffix),
);

const localResultComponents = ["experiments", "results", "local"].map(
  (component) => Buffer.from(component),
);

const envFileName = Buffer.from(".env");
const envFilePrefix = Buffer.from(".env.");

const privateKeyPattern = [
  "-----BEGIN ",
  "(RSA |EC |OPENSSH |DSA )?",
  "PRIVATE KEY-----",
].join("");

const patternDefinitions = [
  {
    category: "private-key",
    working: [new RegExp(privateKeyPattern, "g")],
    history: [privateKeyPattern],
  },
  {
    category: "aws-access-key",
    working: [/(AKIA|ASIA)[0-9A-Z]{16}/g],
    history: ["(AKIA|ASIA)[0-9A-Z]{16}"],
  },
  {
    category: "github-token",
    working: [
      /gh[pousr]_[A-Za-z0-9]{36,255}/g,
      /github_pat_[A-Za-z0-9_]{50,255}/g,
    ],
    history: [
      "gh[pousr]_[A-Za-z0-9]{36,255}",
      "github_pat_[A-Za-z0-9_]{50,255}",
    ],
  },
  {
    category: "openai-key",
    working: [/sk-(proj-|svcacct-)?[A-Za-z0-9_-]{20,}/g],
    history: ["sk-(proj-|svcacct-)?[A-Za-z0-9_-]{20,}"],
  },
  {
    category: "google-api-key",
    working: [/AIza[0-9A-Za-z_-]{35}/g],
    history: ["AIza[0-9A-Za-z_-]{35}"],
  },
  {
    category: "slack-token",
    working: [/xox[baprs]-[0-9A-Za-z-]{20,}/g],
    history: ["xox[baprs]-[0-9A-Za-z-]{20,}"],
  },
  {
    category: "stripe-live-secret",
    working: [/sk_live_[0-9A-Za-z]{20,}/g],
    history: ["sk_live_[0-9A-Za-z]{20,}"],
  },
  {
    category: "credential-assignment",
    working: [
      /(api[_-]?key|client[_-]?secret|password|passwd|access[_-]?token)\s*[:=]\s*["']?[A-Za-z0-9+/=_-]{24,}/gi,
    ],
    history: [
      "(api[_-]?key|client[_-]?secret|password|passwd|access[_-]?token)[[:space:]]*[:=][[:space:]]*[\"']?[A-Za-z0-9+/=_-]{24,}",
    ],
  },
];

const requestedArguments = process.argv.slice(2);
const allowedArguments = new Set(["--working-tree", "--history"]);
const invalidArguments = requestedArguments.filter(
  (argument) => !allowedArguments.has(argument),
);

if (invalidArguments.length > 0) {
  process.stderr.write("scope=scanner category=invalid-arguments count=1\n");
  process.exitCode = 2;
} else {
  const scanWorkingTree =
    requestedArguments.length === 0 ||
    requestedArguments.includes("--working-tree");
  const scanHistory =
    requestedArguments.length === 0 || requestedArguments.includes("--history");

  try {
    const findings = new Map();
    let workingTreeFileCount = 0;
    let historyCommitCount = 0;

    if (scanWorkingTree) {
      const visiblePaths = splitNul(
        runGit(["ls-files", "-z", "--cached", "--others", "--exclude-standard"]),
      );
      const paths = uniquePaths([
        ...visiblePaths,
        ...collectSelectiveIgnoredPaths(),
      ]);

      workingTreeFileCount = paths.length;

      for (const pathBuffer of paths) {
        const stat = lstatSync(pathBuffer);
        if (!stat.isFile() && !stat.isSymbolicLink()) {
          addFinding(
            findings,
            "working-tree",
            displayPath(pathBuffer),
            "unsupported-file-type",
            1,
          );
          continue;
        }
        const content = stat.isSymbolicLink()
          ? readlinkSync(pathBuffer, { encoding: "buffer" })
          : readFileSync(pathBuffer);
        const text = content.toString("utf8");

        for (const definition of patternDefinitions) {
          const count = countMatches(text, definition.working);
          if (count > 0) {
            addFinding(
              findings,
              "working-tree",
              displayPath(pathBuffer),
              definition.category,
              count,
            );
          }
        }
      }
    }

    if (scanHistory) {
      const revisionOutput = runGit(["rev-list", "--all"]).toString("ascii");
      const commits = revisionOutput
        .split("\n")
        .filter((commit) => /^[0-9a-f]{40}$/.test(commit))
        .sort();

      historyCommitCount = commits.length;

      for (const commit of commits) {
        const prefix = Buffer.from(`${commit}:`, "ascii");

        for (const definition of patternDefinitions) {
          for (const gitPattern of definition.history) {
            const result = runGit(
              [
                "grep",
                "-z",
                "-l",
                "-E",
                "-e",
                gitPattern,
                commit,
                "--",
              ],
              [0, 1],
            );

            if (result.length === 0) {
              continue;
            }

            for (const historyPath of splitNul(result)) {
              const pathBuffer = historyPath
                .subarray(0, prefix.length)
                .equals(prefix)
                ? historyPath.subarray(prefix.length)
                : historyPath;

              addFinding(
                findings,
                "history",
                displayPath(pathBuffer),
                definition.category,
                1,
              );
            }
          }
        }
      }
    }

    const orderedFindings = [...findings.values()].sort((left, right) => {
      const scopeDifference =
        scopeOrder.get(left.scope) - scopeOrder.get(right.scope);
      if (scopeDifference !== 0) return scopeDifference;
      const pathDifference = left.path.localeCompare(right.path, "en");
      if (pathDifference !== 0) return pathDifference;
      return left.category.localeCompare(right.category, "en");
    });

    const workingTreeFindingCount = sumFindings(
      orderedFindings,
      "working-tree",
    );
    const historyFindingCount = sumFindings(orderedFindings, "history");

    if (scanWorkingTree) {
      process.stdout.write(
        `scope=working-tree files=${workingTreeFileCount} findings=${workingTreeFindingCount}\n`,
      );
    }
    if (scanHistory) {
      process.stdout.write(
        `scope=history commits=${historyCommitCount} findings=${historyFindingCount}\n`,
      );
    }

    for (const finding of orderedFindings) {
      process.stdout.write(
        `scope=${finding.scope} path=${finding.path} category=${finding.category} count=${finding.count}\n`,
      );
    }

    const total = workingTreeFindingCount + historyFindingCount;
    process.stdout.write(`scope=total findings=${total}\n`);
    process.exitCode = total > 0 ? 1 : 0;
  } catch {
    process.stderr.write("scope=scanner category=operational-error count=1\n");
    process.exitCode = 2;
  }
}

function runGit(argumentsList, acceptedStatuses = [0]) {
  const result = spawnSync("git", argumentsList, {
    cwd: process.cwd(),
    encoding: null,
    maxBuffer: 256 * 1024 * 1024,
    windowsHide: true,
  });

  if (
    result.error ||
    result.signal !== null ||
    !acceptedStatuses.includes(result.status)
  ) {
    throw new Error("git-command-failed");
  }

  return result.stdout ?? Buffer.alloc(0);
}

function splitNul(buffer) {
  const entries = [];
  let start = 0;

  for (let index = 0; index < buffer.length; index += 1) {
    if (buffer[index] !== 0) continue;
    if (index > start) entries.push(buffer.subarray(start, index));
    start = index + 1;
  }

  if (start < buffer.length) entries.push(buffer.subarray(start));
  return entries;
}

function uniquePaths(paths) {
  const unique = new Map();

  for (const pathBuffer of paths) {
    unique.set(pathBuffer.toString("base64"), pathBuffer);
  }

  return [...unique.values()].sort(Buffer.compare);
}

function collectSelectiveIgnoredPaths() {
  const selectedPaths = [];
  const pendingDirectories = [Buffer.alloc(0)];

  while (pendingDirectories.length > 0) {
    const directory = pendingDirectories.pop();
    const filesystemDirectory =
      directory.length === 0 ? Buffer.from(".") : directory;
    const entries = readdirSync(filesystemDirectory, {
      encoding: "buffer",
      withFileTypes: true,
    }).sort((left, right) =>
      Buffer.compare(asBuffer(left.name), asBuffer(right.name)),
    );

    for (const entry of entries) {
      const name = asBuffer(entry.name);
      const pathBuffer = joinRelativePath(directory, name);
      const stat = lstatSync(pathBuffer);

      if (stat.isSymbolicLink()) {
        if (isSelectiveIgnoredPath(pathBuffer)) selectedPaths.push(pathBuffer);
        continue;
      }

      if (stat.isDirectory()) {
        if (isPrunedDirectoryName(name)) continue;
        pendingDirectories.push(pathBuffer);
        continue;
      }

      if (isSelectiveIgnoredPath(pathBuffer)) selectedPaths.push(pathBuffer);
    }
  }

  return selectedPaths;
}

function isPrunedDirectoryName(name) {
  return prunedDirectoryNames.some((candidate) => candidate.equals(name));
}

function isSelectiveIgnoredPath(pathBuffer) {
  const components = splitPathComponents(pathBuffer);
  const fileName = components.at(-1);

  if (!fileName) return false;
  if (fileName.equals(envFileName) || startsWith(fileName, envFilePrefix)) {
    return true;
  }
  if (ignoredFileSuffixes.some((suffix) => endsWith(fileName, suffix))) {
    return true;
  }
  if (
    components.some((component) =>
      ignoredTreeNames.some((candidate) => candidate.equals(component)),
    )
  ) {
    return true;
  }

  return containsComponentSequence(components, localResultComponents);
}

function splitPathComponents(pathBuffer) {
  const components = [];
  let start = 0;

  for (let index = 0; index <= pathBuffer.length; index += 1) {
    if (index !== pathBuffer.length && pathBuffer[index] !== 47) continue;
    if (index > start) components.push(pathBuffer.subarray(start, index));
    start = index + 1;
  }

  return components;
}

function containsComponentSequence(components, sequence) {
  if (components.length < sequence.length) return false;

  for (let start = 0; start <= components.length - sequence.length; start += 1) {
    const matches = sequence.every((expected, offset) =>
      expected.equals(components[start + offset]),
    );
    if (matches) return true;
  }

  return false;
}

function joinRelativePath(directory, name) {
  if (directory.length === 0) return name;
  return Buffer.concat([directory, Buffer.from("/"), name]);
}

function startsWith(value, prefix) {
  return (
    value.length >= prefix.length &&
    value.subarray(0, prefix.length).equals(prefix)
  );
}

function endsWith(value, suffix) {
  return (
    value.length >= suffix.length &&
    value.subarray(value.length - suffix.length).equals(suffix)
  );
}

function asBuffer(value) {
  return Buffer.isBuffer(value) ? value : Buffer.from(value);
}

function countMatches(text, patterns) {
  let count = 0;

  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      count += 1;
      if (match[0].length === 0) pattern.lastIndex += 1;
    }
  }

  return count;
}

function displayPath(pathBuffer) {
  const decoded = pathBuffer.toString("utf8");
  const roundTrip = Buffer.from(decoded, "utf8");

  if (roundTrip.equals(pathBuffer)) {
    return JSON.stringify(decoded);
  }

  return JSON.stringify(`base64:${pathBuffer.toString("base64")}`);
}

function addFinding(findings, scope, path, category, count) {
  const key = `${scope}\u0000${path}\u0000${category}`;
  const current = findings.get(key);

  if (current) {
    current.count += count;
  } else {
    findings.set(key, { scope, path, category, count });
  }
}

function sumFindings(findings, scope) {
  return findings
    .filter((finding) => finding.scope === scope)
    .reduce((total, finding) => total + finding.count, 0);
}
