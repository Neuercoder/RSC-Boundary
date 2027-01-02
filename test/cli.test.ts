import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import * as path from "node:path";
import * as fs from "node:fs";
import * as os from "node:os";
import { test } from "node:test";

import { runScan } from "../src/cli";

const FIXTURES = path.resolve(__dirname, "..", "..", "test", "fixtures");
const LEAKY = path.join(FIXTURES, "leaky");
const CLEAN = path.join(FIXTURES, "clean");
const ALIASES = path.join(FIXTURES, "aliases");
const ALIAS_CONFIG = path.join(FIXTURES, "alias-config");
const MEMBER_JSX = path.join(FIXTURES, "member-jsx");
const RE_EXPORT = path.join(FIXTURES, "re-export");
const AWAIT_TAINT = path.join(FIXTURES, "await-taint");
const ITERATION_TAINT = path.join(FIXTURES, "iteration-taint");
const FUNCTIONAL_TAINT = path.join(FIXTURES, "functional-taint");
const CLI = path.resolve(__dirname, "..", "..", "dist", "cli.js");

test("runScan reports findings and exit code 1 for a leaking fixture", () => {
  const result = runScan([LEAKY, "--json"], process.cwd());
  assert.equal(result.code, 1);
  assert.ok(result.findings.length >= 8, `expected >=8 findings, got ${result.findings.length}`);
  for (const finding of result.findings) {
    assert.ok(typeof finding.file === "string");
    assert.ok(finding.line > 0);
    assert.ok(finding.column > 0);
    assert.ok(finding.ruleId.startsWith("rsc/"));
    assert.ok(finding.severity === "error" || finding.severity === "warning");
  }
});

test("runScan reports clean and exit code 0 for a clean fixture", () => {
  const result = runScan([CLEAN, "--json"], process.cwd());
  assert.equal(result.code, 0);
  assert.equal(result.findings.length, 0);
});

test("runScan resolves @/ imports with the default alias mapping", () => {
  const result = runScan([ALIASES, "--json"], process.cwd());
  assert.equal(result.code, 1);
  assert.ok(
    result.findings.some((finding) => finding.ruleId === "rsc/client-boundary-prop"),
    JSON.stringify(result.findings, null, 2),
  );
  assert.ok(
    result.findings.some((finding) => finding.ruleId === "rsc/server-only-export"),
    JSON.stringify(result.findings, null, 2),
  );
});

test("runScan resolves custom pathAliases from the config file", () => {
  const result = runScan([ALIAS_CONFIG, "--json"], process.cwd());
  assert.equal(result.code, 1);
  const boundary = result.findings.filter((finding) => finding.ruleId === "rsc/client-boundary-prop");
  assert.ok(boundary.length >= 1, JSON.stringify(result.findings, null, 2));
  assert.ok(boundary.some((finding) => finding.message.includes('prop "text"')), JSON.stringify(boundary, null, 2));
});

test("runScan flags member JSX component leaks", () => {
  const result = runScan([MEMBER_JSX, "--json"], process.cwd());
  assert.equal(result.code, 1);
  const boundary = result.findings.filter((finding) => finding.ruleId === "rsc/client-boundary-prop");
  assert.ok(boundary.length >= 3, JSON.stringify(result.findings, null, 2));
  assert.ok(
    boundary.some((finding) => finding.message.includes("<Card.Header>")),
    JSON.stringify(boundary, null, 2),
  );
  assert.ok(
    boundary.some((finding) => finding.message.includes("<Panel.Item>")),
    JSON.stringify(boundary, null, 2),
  );
  assert.ok(
    boundary.some((finding) => finding.message.includes("<Card.Body>")),
    JSON.stringify(boundary, null, 2),
  );
});

test("runScan human output is clean for a clean fixture", () => {
  const result = runScan([CLEAN], process.cwd());
  assert.equal(result.code, 0);
});

test("runScan returns usage error for missing paths and extra arguments", () => {
  assert.equal(runScan(["/definitely/not/here"], process.cwd()).code, 2);
  assert.equal(runScan([LEAKY, CLEAN], process.cwd()).code, 2);
});

test("the built CLI emits valid JSON on stdout", () => {
  // Exit code 1 for findings: execFileSync surfaces it as a thrown error.
  let leakyStdout = "";
  let leakyStatus = 0;
  try {
    execFileSync(process.execPath, [CLI, "scan", LEAKY, "--json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    const failed = error as { status?: number; stdout?: string };
    leakyStatus = failed.status ?? -1;
    leakyStdout = failed.stdout ?? "";
  }
  assert.equal(leakyStatus, 1);
  const parsed = JSON.parse(leakyStdout);
  assert.ok(Array.isArray(parsed));
  assert.ok(parsed.length >= 8);

  const cleanOut = execFileSync(process.execPath, [CLI, "scan", CLEAN, "--json"], {
    encoding: "utf8",
  });
  assert.deepEqual(JSON.parse(cleanOut), []);
});

test("runScan flags re-export traversal leaks", () => {
  const result = runScan([RE_EXPORT, "--json"], process.cwd());
  assert.equal(result.code, 1);
  const exports = result.findings.filter(
    (finding) => finding.ruleId === "rsc/server-only-export",
  );
  assert.ok(exports.length >= 6, JSON.stringify(result.findings, null, 2));
  assert.ok(
    exports.some((finding) => finding.file.includes("lib/barrel.ts")),
    JSON.stringify(exports, null, 2),
  );
  assert.ok(
    exports.some((finding) => finding.file.includes("lib/named.ts")),
    JSON.stringify(exports, null, 2),
  );
  assert.ok(
    exports.some((finding) => finding.file.includes("lib/ns.ts")),
    JSON.stringify(exports, null, 2),
  );
  const boundary = result.findings.filter(
    (finding) => finding.ruleId === "rsc/client-boundary-prop",
  );
  assert.ok(
    boundary.some((finding) => finding.message.includes('prop "apiKey"')),
    JSON.stringify(boundary, null, 2),
  );
});

test("runScan flags await/satisfies/shorthand leaks end to end", () => {
  const result = runScan([AWAIT_TAINT, "--json"], process.cwd());
  assert.equal(result.code, 1);
  const boundary = result.findings.filter(
    (finding) => finding.ruleId === "rsc/client-boundary-prop",
  );
  assert.equal(boundary.length, 3, JSON.stringify(result.findings, null, 2));
});

test("runScan flags iteration/collection leaks end to end", () => {
  const result = runScan([ITERATION_TAINT, "--json"], process.cwd());
  assert.equal(result.code, 1);
  const boundary = result.findings.filter(
    (finding) => finding.ruleId === "rsc/client-boundary-prop",
  );
  assert.equal(boundary.length, 4, JSON.stringify(result.findings, null, 2));
});

test("runScan flags immediately invoked function and collection-transform leaks", () => {
  const result = runScan([FUNCTIONAL_TAINT, "--json"], process.cwd());
  assert.equal(result.code, 1);
  const boundary = result.findings.filter((finding) => finding.ruleId === "rsc/client-boundary-prop");
  assert.equal(boundary.length, 11, JSON.stringify(result.findings, null, 2));
});

test("runScan reports assignment leaks end to end", () => {
  const result = runScan([path.join(FIXTURES, "assignment-taint"), "--json"], process.cwd());
  assert.equal(result.code, 1);
  const boundary = result.findings.filter((finding) => finding.ruleId === "rsc/client-boundary-prop");
  assert.equal(boundary.length, 9, JSON.stringify(result.findings, null, 2));
});

test("CLI rejects unknown options before scanning without writing stdout", () => {
  for (const args of [
    ["--jsno", CLEAN],
    ["--help", "--unknown"],
    ["--help", CLEAN, LEAKY],
    [CLEAN, "--json", "--unknown"],
    ["-j", CLEAN],
    ["--json=true", CLEAN],
    [CLEAN, LEAKY],
  ]) {
    const result = spawnSync(process.execPath, [CLI, "scan", ...args], { encoding: "utf8" });
    assert.equal(result.status, 2, JSON.stringify(args));
    assert.equal(result.stdout, "");
    assert.match(result.stderr, /rsc-boundary: (unknown option|expected at most one scan path)/);
  }
});

test("CLI accepts JSON options before or after the path", () => {
  for (const args of [["--json", CLEAN], [CLEAN, "--json"], ["--json", "--json", CLEAN]]) {
    const result = spawnSync(process.execPath, [CLI, "scan", ...args], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), []);
    assert.equal(result.stderr, "");
  }
});

test("CLI terminator supports dash-prefixed paths without interpreting options", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "rsc-boundary-args-"));
  try {
    for (const name of ["--help", "--json", "--", "-project", "-"]) {
      fs.mkdirSync(path.join(cwd, name));
      fs.writeFileSync(path.join(cwd, name, "page.tsx"), 'export default function Page() { return <p>Hello</p>; }');
      const result = spawnSync(process.execPath, [CLI, "scan", "--json", "--", name], {
        cwd, encoding: "utf8",
      });
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(JSON.parse(result.stdout), []);
      assert.equal(result.stderr, "");
    }
    const extra = spawnSync(process.execPath, [CLI, "scan", "--", "--help", "--json"], {
      cwd, encoding: "utf8",
    });
    assert.equal(extra.status, 2);
    assert.equal(extra.stdout, "");
    const defaultPath = spawnSync(process.execPath, [CLI, "scan", "--json", "--"], {
      cwd, encoding: "utf8",
    });
    assert.equal(defaultPath.status, 0, defaultPath.stderr);
    assert.deepEqual(JSON.parse(defaultPath.stdout), []);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test("CLI preserves help and missing-command exit codes", () => {
  for (const args of [["--help"], ["scan", "--help"]]) {
    const result = spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.match(result.stdout, /usage: rsc-boundary scan/);
    assert.equal(result.stderr, "");
  }
  const missing = spawnSync(process.execPath, [CLI], { encoding: "utf8" });
  assert.equal(missing.status, 2);
  assert.match(missing.stdout, /usage:/);
});

test("CLI detects destructuring-assignment leaks end-to-end", () => {
  const dir = path.join(FIXTURES, "destructuring-assignment");
  let out = "";
  let code = 0;
  try {
    out = execFileSync(process.execPath, [CLI, "scan", dir, "--json"], { encoding: "utf8" });
  } catch (error) {
    const failed = error as { status?: number; stdout?: string };
    code = failed.status ?? -1;
    out = failed.stdout ?? "";
  }
  assert.equal(code, 1);
  const parsed = JSON.parse(out);
  assert.equal(parsed.length, 15);
  assert.ok(parsed.every((f: { ruleId: string }) => f.ruleId === "rsc/client-boundary-prop"));
});

test("runScan reports computed-object-key leaks end to end", () => {
  const result = runScan([path.join(FIXTURES, "computed-object-keys"), "--json"], process.cwd());
  assert.equal(result.code, 1);
  assert.equal(result.findings.length, 8, JSON.stringify(result.findings, null, 2));
  assert.ok(result.findings.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
});

test("built CLI detects typeof-derived leaks while excluding public and void results", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "typeof-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected exit code 1");
  } catch (error) {
    const err = error as { status: number; stdout: string };
    assert.equal(err.status, 1);
    output = err.stdout;
  }
  const parsed = JSON.parse(output);
  assert.equal(parsed.length, 9);
  assert.equal(parsed.filter((f: { ruleId: string }) => f.ruleId === "rsc/client-boundary-prop").length, 7);
  assert.equal(parsed.filter((f: { ruleId: string }) => f.ruleId === "rsc/external-sink").length, 1);
  assert.equal(parsed.filter((f: { ruleId: string }) => f.ruleId === "rsc/server-only-export").length, 1);
});

test("built CLI detects comparison-derived leaks while excluding public results", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "comparison-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected exit code 1");
  } catch (error) {
    const err = error as { status: number; stdout: string };
    assert.equal(err.status, 1);
    output = err.stdout;
  }
  const parsed = JSON.parse(output);
  assert.equal(parsed.length, 28);
  assert.equal(parsed.filter((f: { ruleId: string }) => f.ruleId === "rsc/client-boundary-prop").length, 26);
  assert.equal(parsed.filter((f: { ruleId: string }) => f.ruleId === "rsc/external-sink").length, 1);
  assert.equal(parsed.filter((f: { ruleId: string }) => f.ruleId === "rsc/server-only-export").length, 1);
});

test("built CLI reports element-key taint with no clean-control findings", () => {
  let status = 0;
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "element-key-taint"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const execError = error as { status?: number; stdout?: string };
    status = execError.status ?? -1;
    stdout = execError.stdout ?? "";
  }
  assert.equal(status, 1);
  const parsed = JSON.parse(stdout) as { ruleId: string }[];
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/client-boundary-prop").length, 12);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/external-sink").length, 1);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/server-only-export").length, 1);
  assert.equal(parsed.length, 14);
});

test("built CLI distinguishes environment sources from process metadata", () => {
  let status = 0;
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "process-env-access"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const execError = error as { status?: number; stdout?: string };
    status = execError.status ?? -1;
    stdout = execError.stdout ?? "";
  }
  assert.equal(status, 1);
  const parsed = JSON.parse(stdout) as { ruleId: string }[];
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/client-boundary-prop").length, 6);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/external-sink").length, 1);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/server-only-export").length, 1);
  assert.equal(parsed.length, 8);
});

test("built CLI reports sensitive delete results but not public or discarded results", () => {
  let status = 0;
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "delete-result-taint"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const execError = error as { status?: number; stdout?: string };
    status = execError.status ?? -1;
    stdout = execError.stdout ?? "";
  }
  assert.equal(status, 1);
  const parsed = JSON.parse(stdout) as { ruleId: string }[];
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/client-boundary-prop").length, 8);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/external-sink").length, 1);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/server-only-export").length, 1);
  assert.equal(parsed.length, 10);
});

test("built CLI recognizes configured constructor sources and clean controls", () => {
  let status = 0;
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "constructor-source-taint"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const execError = error as { status?: number; stdout?: string };
    status = execError.status ?? -1;
    stdout = execError.stdout ?? "";
  }
  assert.equal(status, 1);
  const parsed = JSON.parse(stdout) as { ruleId: string }[];
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/client-boundary-prop").length, 10);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/external-sink").length, 1);
  assert.equal(parsed.filter((finding) => finding.ruleId === "rsc/server-only-export").length, 1);
  assert.equal(parsed.length, 12);
});

test("built CLI detects sensitive JSX containers without flagging public containers", () => {
  const root = path.join(FIXTURES, "jsx-container-taint");
  let stdout = "";
  let exitCode: number | string | null = null;
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", root, "--json"], { encoding: "utf8" });
  } catch (error) {
    const failure = error as { stdout: string; status: number };
    stdout = failure.stdout;
    exitCode = failure.status;
  }
  const result = JSON.parse(stdout) as { ruleId: string; message: string }[];
  assert.equal(exitCode, 1);
  assert.equal(result.length, 7);
  assert.equal(result.filter((f: { ruleId: string }) => f.ruleId === "rsc/client-boundary-prop").length, 7);
  assert.ok(!result.some((f: { message: string }) => /prop "(?:clean|discarded|ignored)"/.test(f.message)));
});

test("built CLI detects conditional JSX without flagging clean or discarded values", () => {
  let stdout = "";
  let exitCode: number | null = null;
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "conditional-jsx-taint"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const failure = error as { stdout: string; status: number };
    stdout = failure.stdout;
    exitCode = failure.status;
  }
  const result = JSON.parse(stdout) as { ruleId: string; message: string }[];
  assert.equal(exitCode, 1);
  assert.equal(result.length, 10);
  assert.ok(result.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
  assert.ok(!result.some((finding) => /prop "(?:clean|cleanLogical|discarded|ignored|discardedJsx|ignoredJsx|discardedGuard|discardedCondition)"/.test(finding.message)));
});

test("built CLI detects wrapped JSX without flagging discarded results", () => {
  let stdout = "";
  let exitCode: number | null = null;
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "wrapped-jsx-taint"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const failure = error as { stdout: string; status: number };
    stdout = failure.stdout;
    exitCode = failure.status;
  }
  const result = JSON.parse(stdout) as { ruleId: string; message: string }[];
  assert.equal(exitCode, 1);
  assert.equal(result.length, 11);
  assert.ok(result.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
  assert.ok(!result.some((finding) => /prop "(?:clean|cleanAwait|discarded|discardedScalar|ignored|guard|condition|nestedDiscarded)"/.test(finding.message)));
});

test("built CLI detects inline JSX arrays with environment provenance", () => {
  let stdout = "";
  let exitCode: number | null = null;
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-jsx-taint"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const failure = error as { stdout: string; status: number };
    stdout = failure.stdout;
    exitCode = failure.status;
  }
  const result = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(exitCode, 1);
  assert.equal(result.length, 12);
  assert.ok(result.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
  for (const finding of result) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")));
    assert.ok(finding.line > 0 && finding.column > 0);
  }
  assert.ok(!result.some((finding) => /prop "(?:clean|empty|discarded|ignored|guard|condition|nestedDiscarded)"/.test(finding.message)));
});

test("built CLI detects inline JSX object values with environment provenance", () => {
  let stdout = "";
  let exitCode: number | null = null;
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "object-jsx-taint"), "--json"], { encoding: "utf8" });
  } catch (error) {
    const failure = error as { stdout: string; status: number };
    stdout = failure.stdout;
    exitCode = failure.status;
  }
  const result = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(exitCode, 1);
  assert.equal(result.length, 15);
  assert.ok(result.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
  for (const finding of result) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")));
    assert.ok(finding.line > 0 && finding.column > 0);
  }
  assert.ok(!result.some((finding) => /prop "(?:clean|empty|discarded|ignored|guard|condition|nestedDiscarded|callback)"/.test(finding.message)));
});

test("CLI JSON reports JSX returned by immediately invoked functions", () => {
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "iife-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("Expected scan to fail with boundary violations");
  } catch (err) {
    const error = err as { status: number; stdout: string };
    assert.equal(error.status, 1);
    stdout = error.stdout.toString();
  }
  const findings = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(findings.length, 10);
  const names = ["concise", "block", "expression", "branch", "nested", "wrapped", "attribute", "scalar"];
  for (const name of names) {
    assert.equal(findings.filter((f: { message: string }) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.sources.some((source: string) => source.includes("process.env.PRIVATE_VALUE")));
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("CLI JSON reports JSX returned by inline collection callbacks", () => {
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "collection-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("Expected scan to fail with boundary violations");
  } catch (err) {
    const error = err as { status: number; stdout: string };
    assert.equal(error.status, 1);
    stdout = error.stdout.toString();
  }
  const findings = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(findings.length, 15);
  for (const name of ["concise", "parenthesized", "parenthesizedFlat", "parameter", "block", "expression", "branch", "flat", "nested", "nestedCall", "wrapped", "attribute", "scalar"]) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("CLI JSON reports JSX returned by bracket collection callbacks", () => {
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "bracket-collection-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("Expected scan to fail with boundary violations");
  } catch (err) {
    const error = err as { status: number; stdout: string };
    assert.equal(error.status, 1);
    stdout = error.stdout.toString();
  }
  const findings = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(findings.length, 8);
  for (const name of ["mapped", "flattened", "parenthesized", "branch", "nested", "attribute"]) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("CLI JSON reports JSX returned by inline Array.from mappers", () => {
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-from-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("Expected scan to fail with boundary violations");
  } catch (err) {
    const error = err as { status: number; stdout: string };
    assert.equal(error.status, 1);
    stdout = error.stdout.toString();
  }
  const findings = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(findings.length, 12);
  for (const name of ["concise", "bracket", "parenthesized", "block", "branch", "nested", "nestedCall", "attribute", "thisArg", "scalar"]) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("CLI JSON reports JSX values inside Array.of", () => {
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-of-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("Expected scan to fail with boundary violations");
  } catch (err) {
    const error = err as { status: number; stdout: string };
    assert.equal(error.status, 1);
    stdout = error.stdout.toString();
  }
  const findings = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(findings.length, 13);
  for (const name of ["direct", "bracket", "parenthesized", "later", "nested", "spread", "nestedCall", "mapper", "attribute", "scalar", "multiple"]) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.sources.length <= 3);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("CLI JSON reports JSX values inside mapper-free Array.from", () => {
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-from-values-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("Expected scan to fail with boundary violations");
  } catch (err) {
    const error = err as { status: number; stdout: string };
    assert.equal(error.status, 1);
    stdout = error.stdout.toString();
  }
  const findings = JSON.parse(stdout) as { ruleId: string; message: string; sources: string[]; line: number; column: number }[];
  assert.equal(findings.length, 13);
  for (const name of ["direct", "bracket", "parenthesized", "later", "nested", "spread", "nestedCall", "mapper", "attribute", "scalar", "multiple"]) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.sources.length <= 3);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("built CLI reports literal-array concat JSX boundary values", () => {
  const fixture = path.join(FIXTURES, "array-concat-jsx-taint");
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" });
    assert.fail("expected concat JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; line: number; column: number; sources?: string[];
  }>;
  assert.equal(findings.length, 14);
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array reverse JSX boundary values", () => {
  const fixture = path.join(FIXTURES, "array-reverse-jsx-taint");
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" });
    assert.fail("expected reverse JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  assert.equal(findings.length, 15);
  for (const name of ["reverse", "copied", "bracket", "copiedBracket", "parenthesized",
    "copiedParenthesized", "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"]) {
    assert.equal(findings.filter((finding) => finding.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array sort JSX boundary values", () => {
  const fixture = path.join(FIXTURES, "array-sort-jsx-taint");
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" });
    assert.fail("expected sort JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  assert.equal(findings.length, 17);
  for (const name of ["sort", "copied", "bracket", "copiedBracket", "parenthesized",
    "copiedParenthesized", "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple", "comparator", "copiedComparator"]) {
    assert.equal(findings.filter((finding) => finding.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array flat JSX boundary values", () => {
  const fixture = path.join(FIXTURES, "array-flat-jsx-taint");
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" });
    assert.fail("expected flat JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  assert.equal(findings.length, 15);
  for (const name of ["flat", "depth", "zero", "infinite", "bracket", "parenthesized",
    "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"]) {
    assert.equal(findings.filter((finding) => finding.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array slice JSX boundary values", () => {
  const fixture = path.join(FIXTURES, "array-slice-jsx-taint");
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" });
    assert.fail("expected slice JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  assert.equal(findings.length, 16);
  for (const name of ["slice", "start", "end", "negative", "conservative", "bracket", "parenthesized",
    "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"]) {
    assert.equal(findings.filter((finding) => finding.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array at JSX boundary values", () => {
  const fixture = path.join(FIXTURES, "array-at-jsx-taint");
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" });
    assert.fail("expected at JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  assert.equal(findings.length, 16);
  for (const name of ["at", "positive", "zero", "negative", "conservative", "bracket", "parenthesized",
    "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"]) {
    assert.equal(findings.filter((finding) => finding.message.includes(`prop "${name}"`)).length, 1, name);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

for (const fixture of ["array-find-jsx-taint", "array-find-last-jsx-taint"]) {
  test(`built CLI reports ${fixture} boundary values`, () => {
    let output = "";
    try {
      execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, fixture), "--json"], { encoding: "utf8" });
      assert.fail("expected find JSX fixture to exit with violations");
    } catch (error) {
      const failure = error as { status?: number; stdout?: string };
      assert.equal(failure.status, 1);
      output = failure.stdout ?? "";
    }
    const findings = JSON.parse(output) as Array<{
      ruleId: string; message: string; line: number; column: number; sources?: string[];
    }>;
    const props = ["find", "conservative", "missingPredicate", "bracket", "parenthesized", "later",
      "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"];
    assert.equal(findings.length, props.length + 2);
    for (const prop of props) {
      assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
    }
    for (const finding of findings) {
      assert.equal(finding.ruleId, "rsc/client-boundary-prop");
      assert.ok(finding.line > 0 && finding.column > 0);
      assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
      assert.ok((finding.sources?.length ?? 0) <= 3);
    }
  });
}

for (const fixture of ["array-with-jsx-taint"]) {
  test(`built CLI reports ${fixture} boundary values`, () => {
    let output = "";
    try {
      execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, fixture), "--json"], { encoding: "utf8" });
      assert.fail("expected with JSX fixture to exit with violations");
    } catch (error) {
      const failure = error as { status?: number; stdout?: string };
      assert.equal(failure.status, 1);
      output = failure.stdout ?? "";
    }
    const findings = JSON.parse(output) as Array<{
      ruleId: string; message: string; line: number; column: number; sources?: string[];
    }>;
    const props = ["receiver", "replacement", "conservative", "outOfBounds", "bracket", "parenthesized",
      "nested", "spread", "nestedCall", "attribute", "scalar", "multiple", "negativeIndex", "spreadReceiver", "extraSpread", "missingReplacement"];
    assert.equal(findings.length, props.length + 2);
    for (const prop of props) {
      assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
    }
    for (const finding of findings) {
      assert.equal(finding.ruleId, "rsc/client-boundary-prop");
      assert.ok(finding.line > 0 && finding.column > 0);
      assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
      assert.ok((finding.sources?.length ?? 0) <= 3);
    }
  });
}

for (const fixture of ["array-fill-jsx-taint"]) {
  test(`built CLI reports ${fixture} boundary values`, () => {
    let output = "";
    try {
      execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, fixture), "--json"], { encoding: "utf8" });
      assert.fail("expected fill JSX fixture to exit with violations");
    } catch (error) {
      const failure = error as { status?: number; stdout?: string };
      assert.equal(failure.status, 1);
      output = failure.stdout ?? "";
    }
    const findings = JSON.parse(output) as Array<{
      ruleId: string; message: string; line: number; column: number; sources?: string[];
    }>;
    const props = ["receiver", "replacement", "conservative", "empty", "bracket", "parenthesized",
      "nested", "spread", "nestedCall", "attribute", "scalar", "multiple", "negativeRange", "spreadReceiver", "laterSpread", "missingValue", "emptyRange", "holes"];
    assert.equal(findings.length, props.length + 2);
    for (const prop of props) {
      assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
    }
    for (const finding of findings) {
      assert.equal(finding.ruleId, "rsc/client-boundary-prop");
      assert.ok(finding.line > 0 && finding.column > 0);
      assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
      assert.ok((finding.sources?.length ?? 0) <= 3);
    }
  });
}

test("built CLI reports literal-array copyWithin boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-copy-within-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected copyWithin JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute",
    "conservative", "emptyRange", "negativeRange", "holes", "noArguments", "spreadArguments", "multiple", "scalar"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array toSpliced boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-to-spliced-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected toSpliced JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["receiver", "inserted", "laterInserted", "insertedSpread", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute",
    "conservative", "negativeRange", "holes", "noArguments", "spreadArguments", "multiple", "scalar"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array reducer boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-reduce-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected reducer JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["concise", "withoutInitial", "withoutInitialRight", "callbackSpreadInitial", "right", "block", "expression", "branch", "bracket", "bracketRight", "parenthesized",
    "initial", "initialRight", "initialLaterSpread", "nested", "nestedCall", "attribute", "multiple", "scalar"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array filter boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-filter-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected filter JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array pop boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-pop-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected pop JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array shift boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-shift-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected shift JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-array splice boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-splice-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected splice JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar", "noArguments", "zeroDelete", "spreadArguments", "bounded"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});


test("built CLI reports literal-array iterator JSX boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "array-iterator-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected iterator JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "holes", "multiple", "bounded", "ignoredArgument"];
  assert.equal(findings.length, props.length * 2 + 4);
  for (const method of ["values", "entries"]) {
    for (const prop of props) {
      const matching = findings.filter((item) => item.message.includes(`prop "${method}_${prop}"`));
      assert.equal(matching.length, 1, `${method}_${prop}`);
      if (prop === "bounded") assert.equal(matching[0].sources?.length, 3);
    }
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 2);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 2);
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal-object values/entries JSX boundary values", () => {
  let output = "";
  try {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "object-values-jsx-taint"), "--json"], { encoding: "utf8" });
    assert.fail("expected object values JSX fixture to exit with violations");
  } catch (error) {
    const failure = error as { status?: number; stdout?: string };
    assert.equal(failure.status, 1);
    output = failure.stdout ?? "";
  }
  const findings = JSON.parse(output) as Array<{
    ruleId: string; message: string; line: number; column: number; sources?: string[];
  }>;
  const props = ["literal", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "multiple", "ignoredArgument"];
  assert.equal(findings.length, props.length * 2 + 4);
  for (const method of ["values", "entries"]) {
    for (const prop of props) {
      assert.equal(findings.filter((item) => item.message.includes(`prop "${method}_${prop}"`)).length, 1, `${method}_${prop}`);
    }
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 2);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 2);
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("built CLI reports literal Object.fromEntries JSX values", () => {
  let output = "";
  assert.throws(() => {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "object-from-entries-jsx-taint"), "--json"], { encoding: "utf8" });
  }, (error: unknown) => {
    const result = error as { status: number; stdout: string };
    assert.equal(result.status, 1);
    output = result.stdout;
    return true;
  });
  const findings = JSON.parse(output) as Array<{ ruleId: string; message: string; sources?: string[] }>;
  assert.equal(findings.length, 10);
  assert.ok(findings.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
  assert.ok(findings.every((finding) => finding.sources?.some((source) => /PRIVATE_VALUE/.test(source))));
});

test("built CLI reports literal Object.assign JSX boundary values", () => {
  let output = "";
  assert.throws(() => {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "object-assign-jsx-taint"), "--json"], { encoding: "utf8" });
  }, (error: unknown) => {
    const result = error as { status: number; stdout: string };
    assert.equal(result.status, 1);
    output = result.stdout;
    return true;
  });
  const findings = JSON.parse(output) as Array<{ ruleId: string; message: string; sources?: string[] }>;
  assert.equal(findings.length, 14);
  assert.ok(findings.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
  assert.ok(findings.every((finding) => finding.sources?.some((source) => /PRIVATE_VALUE/.test(source))));
});

test("built CLI reports literal Object integrity wrapper JSX values", () => {
  let output = "";
  assert.throws(() => {
    execFileSync(process.execPath, [CLI, "scan", path.join(FIXTURES, "object-integrity-jsx-taint"), "--json"], { encoding: "utf8" });
  }, (error: unknown) => {
    const result = error as { status: number; stdout: string };
    assert.equal(result.status, 1);
    output = result.stdout;
    return true;
  });
  const findings = JSON.parse(output) as Array<{ ruleId: string; sources?: string[] }>;
  assert.equal(findings.length, 14);
  assert.ok(findings.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
  assert.ok(findings.every((finding) => finding.sources?.some((source) => /PRIVATE_VALUE/.test(source))));
});

test("built CLI reports literal Promise combinator JSX values", () => {
  const fixture = path.join(FIXTURES, "promise-combinator-jsx-taint");
  assert.throws(
    () => execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" }),
    (err: unknown) => {
      const error = err as { status: number; stdout: string };
      assert.equal(error.status, 1);
      const findings = JSON.parse(error.stdout) as Array<{ ruleId: string; sources: string[] }>;
      assert.equal(findings.length, 12);
      assert.ok(findings.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
      assert.ok(findings.every((finding) => finding.sources.some((source) => /PRIVATE_VALUE/.test(source))));
      return true;
    },
  );
});

test("built CLI reports Promise.resolve JSX values", () => {
  const fixture = path.join(FIXTURES, "promise-resolve-jsx-taint");
  assert.throws(
    () => execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" }),
    (err: unknown) => {
      const error = err as { status: number; stdout: string };
      assert.equal(error.status, 1);
      const findings = JSON.parse(error.stdout) as Array<{ ruleId: string; sources: string[] }>;
      assert.equal(findings.length, 13);
      assert.ok(findings.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
      assert.ok(findings.every((finding) => finding.sources.some((source) => /PRIVATE_VALUE/.test(source))));
      return true;
    },
  );
});


test("built CLI reports Array constructor JSX values", () => {
  const fixture = path.join(FIXTURES, "array-constructor-jsx-taint");
  assert.throws(
    () => execFileSync(process.execPath, [CLI, "scan", fixture, "--json"], { encoding: "utf8" }),
    (err: unknown) => {
      const error = err as { status: number; stdout: string };
      assert.equal(error.status, 1);
      const findings = JSON.parse(error.stdout) as Array<{ ruleId: string; sources: string[] }>;
      assert.equal(findings.length, 16);
      assert.ok(findings.every((finding) => finding.ruleId === "rsc/client-boundary-prop"));
      assert.ok(findings.every((finding) => finding.sources.some((source) => /PRIVATE_VALUE/.test(source))));
      return true;
    },
  );
});
