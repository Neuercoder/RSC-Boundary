import assert from "node:assert/strict";
import * as path from "node:path";
import { test } from "node:test";

import { analyzeFiles, collectFiles, resolveImport, RULES } from "../src/analyzer";
import { defaultConfig, RscBoundaryConfig } from "../src/config";

const FIXTURES = path.resolve(__dirname, "..", "..", "test", "fixtures");
const LEAKY = path.join(FIXTURES, "leaky");
const CLEAN = path.join(FIXTURES, "clean");
const ALIASES = path.join(FIXTURES, "aliases");
const MEMBER_JSX = path.join(FIXTURES, "member-jsx");
const RE_EXPORT = path.join(FIXTURES, "re-export");
const AWAIT_TAINT = path.join(FIXTURES, "await-taint");
const ITERATION_TAINT = path.join(FIXTURES, "iteration-taint");
const FUNCTIONAL_TAINT = path.join(FIXTURES, "functional-taint");

function analyze(dir: string, config = defaultConfig()) {
  const files = collectFiles(dir, config);
  return analyzeFiles(files, { config, rootDir: dir });
}

function byRule(findings: ReturnType<typeof analyzeFiles>["findings"], ruleId: string) {
  return findings.filter((finding) => finding.ruleId === ruleId);
}

test("flags sensitive process.env passed as a client-component prop", () => {
  const result = analyze(LEAKY);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const apiKey = boundary.find((finding) => finding.message.includes('prop "apiKey"'));
  assert.ok(apiKey, "expected a client-boundary finding for the apiKey prop");
  assert.ok(apiKey.file.endsWith("app/page.tsx"));
  assert.ok(apiKey.sources.some((source) => source.includes("process.env.SUPABASE_SESSION_ID")));
  assert.equal(apiKey.severity, "error");
});

test("flags data derived from a server-module call passed to a client component", () => {
  const result = analyze(LEAKY);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const title = boundary.find((finding) => finding.message.includes('prop "title"'));
  assert.ok(title, "expected a client-boundary finding for the title prop");
  assert.ok(
    title.sources.some((source) => source.includes("server module")),
    `expected a server-module source in ${JSON.stringify(title.sources)}`,
  );
});

test("flags exports of sensitive values from server-only modules", () => {
  const result = analyze(LEAKY);
  const exports = byRule(result.findings, RULES.SERVER_ONLY_EXPORT);
  assert.ok(exports.length >= 3, `expected >=3 server-only-export findings, got ${exports.length}`);
  const key = exports.find((finding) => finding.message.includes("SUPABASE_KEY"));
  assert.ok(key, "expected a finding for exported SUPABASE_KEY");
  const alias = exports.find((finding) => finding.message.includes('as "publicKey"'));
  assert.ok(alias, "expected a finding for the aliased export publicKey");
  const header = exports.find((finding) => finding.message.includes("buildAuthHeader"));
  assert.ok(header, "expected a finding for exported buildAuthHeader");
});

test("flags sensitive values flowing into external sinks", () => {
  const result = analyze(LEAKY);
  const sinks = byRule(result.findings, RULES.EXTERNAL_SINK);
  assert.ok(sinks.length >= 1, `expected >=1 external-sink finding, got ${sinks.length}`);
  assert.equal(sinks[0].severity, "warning");
  assert.ok(sinks[0].message.includes("console.log"));
});

test("flags client files importing server modules", () => {
  const result = analyze(LEAKY);
  const imports = byRule(result.findings, RULES.CLIENT_IMPORTS_SERVER);
  assert.ok(imports.length >= 1, `expected >=1 client-imports-server finding, got ${imports.length}`);
  assert.ok(imports[0].file.endsWith("components/client-panel.tsx"));
});

test("reports nothing for clean fixtures", () => {
  const result = analyze(CLEAN);
  assert.equal(result.findings.length, 0, JSON.stringify(result.findings, null, 2));
});

test("findings carry a file, line, column, and taint chain", () => {
  const result = analyze(LEAKY);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.ok(boundary.length > 0);
  for (const finding of boundary) {
    assert.ok(finding.line > 0);
    assert.ok(finding.column > 0);
    assert.ok(finding.sources.length > 0);
    assert.ok(finding.message.length > 0);
  }
});

test("config suppression removes matching findings", () => {
  const config = defaultConfig();
  config.suppress = [{ ruleId: RULES.EXTERNAL_SINK }];
  const result = analyze(LEAKY, config);
  assert.equal(byRule(result.findings, RULES.EXTERNAL_SINK).length, 0);
  assert.ok(byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP).length > 0);
});

test("sensitive member reads taint even when the base object is unknown", () => {
  const config = defaultConfig();
  const files = [
    path.join(FIXTURES, "member-read", "page.tsx"),
    path.join(FIXTURES, "member-read", "card.tsx"),
  ];
  const result = analyzeFiles(files, { config });
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.ok(boundary.length >= 1, JSON.stringify(result.findings, null, 2));
  assert.ok(
    boundary.some((finding) => finding.sources.some((source) => source.includes("sensitive member"))),
    JSON.stringify(boundary, null, 2),
  );
});

test("default-parameter taint does not depend on sensitive-name matching", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const files = collectFiles(LEAKY, config);
  const result = analyzeFiles(files, { config });
  const exports = byRule(result.findings, RULES.SERVER_ONLY_EXPORT);
  assert.ok(
    exports.some((finding) => finding.message.includes("buildAuthHeader")),
    `expected buildAuthHeader export finding, got ${JSON.stringify(exports, null, 2)}`,
  );
});

test("resolveImport resolves @/ aliases against the project root", () => {
  const from = path.join(ALIASES, "app", "page.tsx");
  const resolved = resolveImport(from, "@/lib/server/session", defaultConfig(), ALIASES);
  assert.equal(resolved, path.join(ALIASES, "lib", "server", "session.ts"));
  const card = resolveImport(from, "@/components/card", defaultConfig(), ALIASES);
  assert.equal(card, path.join(ALIASES, "components", "card.tsx"));
});

test("resolveImport honors custom pathAliases with wildcard capture", () => {
  const config: RscBoundaryConfig = {
    pathAliases: {
      "@components/*": ["./src/components/*", "./components/*"],
      "@lib/server/session": ["./lib/server/session.ts"],
    },
  };
  const from = path.join(ALIASES, "app", "page.tsx");
  assert.equal(
    resolveImport(from, "@components/card", config, ALIASES),
    path.join(ALIASES, "components", "card.tsx"),
  );
  assert.equal(
    resolveImport(from, "@lib/server/session", config, ALIASES),
    path.join(ALIASES, "lib", "server", "session.ts"),
  );
});

test("flags tainted props through @/ aliased client-component imports", () => {
  const result = analyze(ALIASES);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.ok(boundary.length >= 2, JSON.stringify(result.findings, null, 2));
  assert.ok(
    boundary.some((finding) => finding.message.includes('prop "apiKey"')),
    JSON.stringify(boundary, null, 2),
  );
  assert.ok(
    boundary.some((finding) => finding.message.includes('prop "title"')),
    JSON.stringify(boundary, null, 2),
  );
  // The alias-imported server module contributes the taint chain.
  assert.ok(
    boundary.some((finding) =>
      finding.sources.some((source) => source.includes("server module")),
    ),
    JSON.stringify(boundary, null, 2),
  );
});

test("flags sensitive exports from an @/-aliased server module", () => {
  const result = analyze(ALIASES);
  const exports = byRule(result.findings, RULES.SERVER_ONLY_EXPORT);
  assert.ok(exports.length >= 1, JSON.stringify(result.findings, null, 2));
  assert.ok(exports[0].file.endsWith("lib/server/session.ts"));
});

test("flags tainted props and children on member JSX components (<Foo.Bar>)", () => {
  const result = analyze(MEMBER_JSX);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.ok(boundary.length >= 3, JSON.stringify(result.findings, null, 2));
  assert.ok(
    boundary.some((finding) => finding.message.includes('<Card.Header> prop "title"')),
    JSON.stringify(boundary, null, 2),
  );
  assert.ok(
    boundary.some((finding) => finding.message.includes('<Panel.Item> prop "apiKey"')),
    JSON.stringify(boundary, null, 2),
  );
  assert.ok(
    boundary.some((finding) => finding.message.includes("inside client component <Card.Body>")),
    JSON.stringify(boundary, null, 2),
  );
  // A member tag with a non-tainted prop stays silent.
  assert.ok(!boundary.some((finding) => finding.message.includes('prop "subtitle"')));
});

test("flags barrels re-exporting sensitive values (export *, named, namespace)", () => {
  const result = analyze(RE_EXPORT);
  const exports = byRule(result.findings, RULES.SERVER_ONLY_EXPORT);
  // export * barrel: both the value and the function chain through.
  assert.ok(
    exports.some(
      (finding) =>
        finding.file.endsWith("lib/barrel.ts") && finding.message.includes('"API_TOKEN"'),
    ),
    JSON.stringify(exports, null, 2),
  );
  assert.ok(
    exports.some(
      (finding) =>
        finding.file.endsWith("lib/barrel.ts") && finding.message.includes('"getSession"'),
    ),
    JSON.stringify(exports, null, 2),
  );
  // export { x } from: flagged on the barrel.
  assert.ok(
    exports.some((finding) => finding.file.endsWith("lib/named.ts")),
    JSON.stringify(exports, null, 2),
  );
  // export * as ns from: namespace finding on the barrel.
  assert.ok(
    exports.some(
      (finding) =>
        finding.file.endsWith("lib/ns.ts") && finding.message.includes('"secrets"'),
    ),
    JSON.stringify(exports, null, 2),
  );
  // Two-hop export * chain: both hops flagged.
  assert.ok(
    exports.some((finding) => finding.file.endsWith("lib/chain-a.ts")),
    JSON.stringify(exports, null, 2),
  );
  assert.ok(
    exports.some((finding) => finding.file.endsWith("lib/mid.ts")),
    JSON.stringify(exports, null, 2),
  );
});

test("importers of barrels inherit taint, incl. client components via barrels", () => {
  const result = analyze(RE_EXPORT);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  // <Card> itself arrives through lib/ui-barrel.ts (export * of a client file).
  assert.ok(
    boundary.some((finding) => finding.message.includes('prop "apiKey"')),
    JSON.stringify(boundary, null, 2),
  );
  assert.ok(
    boundary.some((finding) => finding.message.includes('prop "title"')),
    JSON.stringify(boundary, null, 2),
  );
});

test("re-export cycles do not hang the analyzer", () => {
  const result = analyze(RE_EXPORT);
  assert.ok(result.findings.length > 0);
});

test("await unwraps server-call taint into client-boundary props", () => {
  const result = analyze(AWAIT_TAINT);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, 3, JSON.stringify(boundary, null, 2));
  // `value`, `checked`, and `box` are neutral names: only passthrough can flag them.
  const awaited = boundary.find((finding) => finding.line === 12);
  assert.ok(awaited, JSON.stringify(boundary, null, 2));
  assert.ok(
    awaited.sources.some((source) => source.includes("loadValue")),
    JSON.stringify(awaited.sources, null, 2),
  );
});

test("satisfies and shorthand objects are transparent to taint", () => {
  const result = analyze(AWAIT_TAINT);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const satisfied = boundary.find((finding) => finding.line === 11);
  assert.ok(satisfied, JSON.stringify(boundary, null, 2));
  assert.ok(
    satisfied.sources.some((source) => source.includes("process.env")),
    JSON.stringify(satisfied.sources, null, 2),
  );
  const shorthand = boundary.find((finding) => finding.line === 13);
  assert.ok(shorthand, JSON.stringify(boundary, null, 2));
  assert.ok(
    shorthand.sources.some((source) => source.includes("box.value")),
    JSON.stringify(shorthand.sources, null, 2),
  );
});

test("collection callbacks inherit receiver taint (rows.map)", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(ITERATION_TAINT, config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  // `rows`, `entry`, `labels` are neutral names: only receiver-to-parameter
  // binding can flag `labels[0]`.
  const mapped = boundary.find((finding) => finding.line === 20);
  assert.ok(mapped, JSON.stringify(boundary, null, 2));
  assert.ok(
    mapped.sources.some((source) => source.includes("rows.map")),
    JSON.stringify(mapped.sources, null, 2),
  );
});

test("for-of and for-in loops propagate iterated taint", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(ITERATION_TAINT, config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  // `for (const item of rows)` -> `current`; neutral names throughout.
  const forOf = boundary.find((finding) => finding.line === 21);
  assert.ok(forOf, JSON.stringify(boundary, null, 2));
  assert.ok(
    forOf.sources.some((source) => source.includes("item")),
    JSON.stringify(forOf.sources, null, 2),
  );
  // `for (const field in cfg)` -> `active`.
  const forIn = boundary.find((finding) => finding.line === 22);
  assert.ok(forIn, JSON.stringify(boundary, null, 2));
  assert.ok(
    forIn.sources.some((source) => source.includes("field")),
    JSON.stringify(forIn.sources, null, 2),
  );
});

test("mutating collection calls merge argument taint into the receiver", () => {
  const result = analyze(ITERATION_TAINT);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  // `bucket.push(process.env.API_SECRET)` taints `bucket`, so `bucket[0]` flags.
  const pushed = boundary.find((finding) => finding.line === 23);
  assert.ok(pushed, JSON.stringify(boundary, null, 2));
  assert.ok(
    pushed.sources.some((source) => source.includes("process.env")),
    JSON.stringify(pushed.sources, null, 2),
  );
});

test("immediately invoked functions and collection transforms preserve returned taint", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(FUNCTIONAL_TAINT, config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["direct", "block", "ordinary", "wrapped", "asyncResult", "nested", "mapped", "flattened", "functionMap", "withThis", "stored"];
  assert.equal(boundary.length, expected.length);
  for (const prop of expected) {
    const finding = boundary.find((item) => item.message.includes(`prop "${prop}"`));
    assert.ok(finding, `missing ${prop}`);
    assert.ok(finding.sources.some((source) => source.includes("process.env.API_SECRET")));
  }
  for (const rule of [RULES.EXTERNAL_SINK, RULES.SERVER_ONLY_EXPORT]) {
    const matches = byRule(result.findings, rule);
    assert.equal(matches.length, 1);
    assert.ok(matches[0].sources.some((source) => source.includes("process.env.API_SECRET")));
  }
});

const ASSIGNMENT_TAINT = path.join(FIXTURES, "assignment-taint");

function assignmentBoundaries() {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  return byRule(analyze(ASSIGNMENT_TAINT, config).findings, RULES.CLIENT_BOUNDARY_PROP);
}

test("logical assignments and indexed += preserve taint", () => {
  const boundary = assignmentBoundaries();
  for (const line of [21, 22, 23, 24, 25]) {
    const finding = boundary.find((entry) => entry.line === line);
    assert.ok(finding, JSON.stringify(boundary, null, 2));
    assert.ok(finding.sources.some((source) => source.includes("process.env")));
  }
});

test("assignment expression results propagate taint without tainting clean RHS or sibling indices", () => {
  const boundary = assignmentBoundaries();
  assert.deepEqual(boundary.map((finding) => finding.line).sort((a, b) => a - b),
    [21, 22, 23, 24, 25, 26, 27, 28, 29]);
});

const DESTRUCTURING_ASSIGNMENT = path.join(FIXTURES, "destructuring-assignment-extended");
const DESTRUCTURING_PROPS = [
  "objectAlias", "shorthand", "nested", "arrayFirst", "arrayNested",
  "arrayRest", "objectRest", "propertyTarget", "elementTarget",
  "objectDefault", "shorthandDefault", "arrayDefault", "nestedDefault",
  "expressionResult", "assignedResult",
];

function destructuringProps(config: RscBoundaryConfig) {
  const boundary = byRule(analyze(DESTRUCTURING_ASSIGNMENT, config).findings, RULES.CLIENT_BOUNDARY_PROP);
  return boundary.map((finding) => /prop "([^"]+)"/.exec(finding.message)?.[1]).sort();
}

test("destructuring assignments propagate RHS and default taint without sensitive-name heuristics", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  assert.deepEqual(destructuringProps(config), [...DESTRUCTURING_PROPS].sort());
});

test("destructuring assignments recognize sensitive member keys including nested and quoted keys", () => {
  assert.deepEqual(destructuringProps(defaultConfig()),
    [...DESTRUCTURING_PROPS, "sensitiveMember", "quotedMember", "nestedMember"].sort());
  const boundary = byRule(analyze(DESTRUCTURING_ASSIGNMENT).findings, RULES.CLIENT_BOUNDARY_PROP);
  for (const [prop, member] of [
    ["sensitiveMember", "password"], ["quotedMember", "apiKey"], ["nestedMember", "credentials"],
  ]) {
    const finding = boundary.find((entry) => entry.message.includes(`prop "${prop}"`));
    assert.ok(finding?.sources.some((source) => source.includes(member)), JSON.stringify(finding));
  }
});

test("destructuring assignments propagate taint to each supported target", () => {
  const dir = path.join(FIXTURES, "destructuring-assignment");
  const { findings } = analyze(dir);
  const boundary = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  // The first fifteen props leak; the four clean controls must stay clean.
  assert.deepEqual(boundary.map((f) => f.line).sort((a, b) => a - b),
    Array.from({ length: 15 }, (_, i) => 26 + i));
  assert.ok(boundary.every((f) => f.file.endsWith("page.tsx")));
});

test("computed object keys propagate taint without flagging public keys", () => {
  const result = analyze(path.join(FIXTURES, "computed-object-keys"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["direct", "indirect", "nested", "spread", "method", "getter", "setter", "inline"];
  assert.equal(boundary.length, expected.length, JSON.stringify(result.findings, null, 2));
  for (const name of expected) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${name}"`)), name);
  }
  assert.ok(boundary.find((finding) => finding.message.includes('prop "direct"'))
    ?.sources.some((source) => source.includes("process.env.INTERNAL_VALUE")));
});

test("comma expressions propagate only their final value to boundaries and sinks", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(path.join(FIXTURES, "comma-expression"), config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["direct", "chain", "indirect", "nested", "template"];
  assert.equal(boundary.length, expected.length, JSON.stringify(result.findings, null, 2));
  for (const name of expected) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${name}"`)), name);
  }
  for (const name of ["direct", "chain", "nested", "template"]) {
    assert.ok(boundary.find((finding) => finding.message.includes(`prop "${name}"`))
      ?.sources.some((source) => source.includes("process.env.INTERNAL_VALUE")), name);
  }
  const sinks = byRule(result.findings, RULES.EXTERNAL_SINK);
  assert.equal(sinks.length, 1, JSON.stringify(sinks, null, 2));
  assert.equal(sinks[0].line, 8);
  assert.ok(sinks[0].sources.some((source) => source.includes("process.env.INTERNAL_VALUE")));
});

test("arithmetic and bitwise results retain either operand's taint", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(path.join(FIXTURES, "arithmetic-bitwise"), config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const operators = [
    "subtract", "multiply", "divide", "remainder", "power",
    "leftShift", "rightShift", "unsignedShift", "and", "or", "xor",
  ];
  const expected = [
    ...operators.flatMap((name) => [`${name}Left`, `${name}Right`]),
    "derived", "nested", "template",
  ];
  assert.equal(boundary.length, expected.length, JSON.stringify(result.findings, null, 2));
  for (const name of expected) {
    const finding = boundary.find((entry) => entry.message.includes(`prop "${name}"`));
    assert.ok(finding, name);
    assert.ok(finding.sources.some((source) => source.includes("process.env.INTERNAL_VALUE")), name);
  }
  const sinks = byRule(result.findings, RULES.EXTERNAL_SINK);
  assert.equal(sinks.length, 1, JSON.stringify(sinks, null, 2));
  assert.equal(sinks[0].line, 4);
  assert.ok(sinks[0].sources.some((source) => source.includes("process.env.INTERNAL_VALUE")));
});

test("compound arithmetic and bitwise assignments taint results and updated targets", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(path.join(FIXTURES, "compound-arithmetic"), config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const operators = [
    "add", "subtract", "multiply", "divide", "remainder", "power",
    "leftShift", "rightShift", "unsignedShift", "and", "or", "xor",
  ];
  const expected = [
    ...operators.flatMap((name) => [`${name}Stored`, `${name}Left`, `${name}Right`]),
    "property", "element", "nested",
  ];
  assert.deepEqual(boundary.map((finding) =>
    /prop "([^"]+)"/.exec(finding.message)?.[1]).sort(), expected.sort());
  for (const name of operators) {
    assert.ok(boundary.find((finding) => finding.message.includes(`prop "${name}Right"`))
      ?.sources.some((source) => source.includes("process.env.INTERNAL_VALUE")), name);
  }
  const sinks = byRule(result.findings, RULES.EXTERNAL_SINK);
  assert.equal(sinks.length, 1, JSON.stringify(sinks, null, 2));
  assert.ok(sinks[0].sources.some((source) => source.includes("process.env.INTERNAL_VALUE")));
});

test("tagged template results inherit tag function taint without sensitive-name heuristics", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const { findings } = analyze(path.join(FIXTURES, "tagged-callee"), config);
  const boundary = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["imported", "interpolated", "local", "member", "element", "stored", "nested", "interpolation", "configured"];
  assert.equal(boundary.length, expected.length);
  for (const prop of expected) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${prop}"`)), `missing ${prop}`);
  }
  const imported = boundary.find((finding) => finding.message.includes('prop "imported"'));
  assert.ok(imported?.sources?.some((source) => source.includes("@/server/render")));
  const local = boundary.find((finding) => finding.message.includes('prop "local"'));
  assert.ok(local?.sources?.some((source) => source.includes("process.env")));
  const configured = boundary.find((finding) => finding.message.includes('prop "configured"'));
  assert.ok(configured?.sources?.some((source) => source.includes("tagged template sql (data source)")));
  const external = byRule(findings, RULES.EXTERNAL_SINK);
  assert.equal(external.length, 1);
  assert.ok(external[0].sources?.some((source) => source.includes("@/server/render")));
});

test("object methods and getters propagate sensitive returns without name heuristics", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const { findings } = analyze(path.join(FIXTURES, "object-callable"), config);
  const boundary = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["method", "getter", "asyncMethod", "nested", "stored", "inline", "element"];
  assert.equal(boundary.length, expected.length);
  for (const prop of expected) {
    const finding = boundary.find((item) => item.message.includes(`prop "${prop}"`));
    assert.ok(finding, `missing ${prop}`);
    assert.ok(finding.sources.length > 0, `missing provenance for ${prop}`);
  }
  const element = boundary.find((finding) => finding.message.includes('prop "element"'));
  assert.ok(element?.sources.some((source) => source.includes("process.env.INTERNAL_VALUE")));
  const sinks = byRule(findings, RULES.EXTERNAL_SINK);
  assert.equal(sinks.length, 1);
  assert.ok(sinks[0].sources.some((source) => source.includes("methods.read")));
  const exports = byRule(findings, RULES.SERVER_ONLY_EXPORT);
  assert.equal(exports.length, 2);
  for (const finding of exports) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.INTERNAL_VALUE")));
  }
});

test("concise arrow functions propagate sensitive returns without name heuristics", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const { findings } = analyze(path.join(FIXTURES, "concise-arrow"), config);
  const boundary = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["direct", "asyncResult", "wrapped", "derived", "objectResult", "alias", "stored", "callable"];
  assert.equal(boundary.length, expected.length);
  for (const prop of expected) {
    const finding = boundary.find((item) => item.message.includes(`prop "${prop}"`));
    assert.ok(finding, `missing ${prop}`);
    assert.ok(finding.sources.some((source) => source.includes("process.env")));
  }
  const sinks = byRule(findings, RULES.EXTERNAL_SINK);
  assert.equal(sinks.length, 1);
  assert.ok(sinks[0].sources.some((source) => source.includes("process.env")));
  const exports = byRule(findings, RULES.SERVER_ONLY_EXPORT);
  assert.equal(exports.length, 2);
  for (const finding of exports) {
    assert.ok(finding.sources.some((source) => source.includes("process.env")));
  }
});

test("typeof results retain source provenance without tainting public or void results", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const { findings } = analyze(path.join(FIXTURES, "typeof-taint"), config);
  const expected = ["direct", "stored", "wrapped", "nested", "template", "repeated", "fallback"];
  const boundary = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, expected.length);
  for (const prop of expected) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${prop}"`)), `missing ${prop}`);
  }
  assert.equal(byRule(findings, RULES.EXTERNAL_SINK).length, 1);
  assert.equal(byRule(findings, RULES.SERVER_ONLY_EXPORT).length, 1);
  assert.equal(findings.length, 9);
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env")));
  }
});

test("comparison results retain either operand's provenance without tainting public results", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const { findings } = analyze(path.join(FIXTURES, "comparison-taint"), config);
  const operators = ["equal", "notEqual", "strictEqual", "strictNotEqual", "less",
    "lessEqual", "greater", "greaterEqual", "member", "instance"];
  const expected = operators.flatMap((operator) => [operator + "Left", operator + "Right"])
    .concat(["stored", "wrapped", "nested", "template", "repeated", "logical"]);
  const boundary = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, expected.length);
  for (const prop of expected) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${prop}"`)), `missing ${prop}`);
  }
  assert.equal(byRule(findings, RULES.EXTERNAL_SINK).length, 1);
  assert.equal(byRule(findings, RULES.SERVER_ONLY_EXPORT).length, 1);
  assert.equal(findings.length, 28);
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env")));
  }
});

test("element access retains sensitive key provenance without tainting public lookups", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const { findings } = analyze(path.join(FIXTURES, "element-key-taint"), config);
  const expected = ["direct", "stored", "array", "optional", "nested", "wrapped",
    "derived", "template", "repeated", "alias", "returned", "base"];
  const boundary = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, expected.length);
  for (const prop of expected) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${prop}"`)), `missing ${prop}`);
  }
  assert.equal(byRule(findings, RULES.EXTERNAL_SINK).length, 1);
  assert.equal(byRule(findings, RULES.SERVER_ONLY_EXPORT).length, 1);
  assert.equal(findings.length, 14);
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env")));
  }
});

test("recognizes static process env accesses without tainting process metadata", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(path.join(FIXTURES, "process-env-access"), config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, 6);
  for (const name of ["dotted", "bracket", "nested", "optional", "template", "stored"]) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${name}"`)), name);
  }
  assert.equal(byRule(result.findings, RULES.EXTERNAL_SINK).length, 1);
  assert.equal(byRule(result.findings, RULES.SERVER_ONLY_EXPORT).length, 1);
  assert.equal(result.findings.length, 8);
  for (const finding of result.findings) {
    assert.ok(finding.sources.length > 0);
  }
  const nested = boundary.find((finding) => finding.message.includes('prop "nested"'));
  assert.ok(nested?.sources.includes("process.env"));
});

test("preserves sensitive provenance through delete results with clean discarded results", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(path.join(FIXTURES, "delete-result-taint"), config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, 8);
  for (const name of ["direct", "optional", "stored", "wrapped", "nested", "template", "keyed", "returned"]) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${name}"`)), name);
  }
  assert.equal(byRule(result.findings, RULES.EXTERNAL_SINK).length, 1);
  assert.equal(byRule(result.findings, RULES.SERVER_ONLY_EXPORT).length, 1);
  assert.equal(result.findings.length, 10);
  for (const finding of result.findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env")));
  }
});

test("recognizes configured constructor sources without tainting public or discarded results", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  config.sourceCalls = ["^Vault$", "^providers\\.open$", "^createClient$"];
  const result = analyze(path.join(FIXTURES, "constructor-source-taint"), config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, 10);
  for (const name of ["direct", "bare", "member", "stored", "wrapped", "nested", "template", "returned", "defaultSource", "argument"]) {
    assert.ok(boundary.some((finding) => finding.message.includes(`prop "${name}"`)), name);
  }
  assert.equal(byRule(result.findings, RULES.EXTERNAL_SINK).length, 1);
  assert.equal(byRule(result.findings, RULES.SERVER_ONLY_EXPORT).length, 1);
  assert.equal(result.findings.length, 12);
  for (const finding of result.findings) {
    const argument = finding.message.includes('prop "argument"');
    assert.ok(finding.sources.some((source) =>
      argument ? source.includes("process.env") : source.includes("(data source)")));
  }
});

test("default source patterns recognize constructor invocations", () => {
  const config = defaultConfig();
  config.sensitiveIdentifiers = [];
  config.sensitiveMembers = [];
  const result = analyze(path.join(FIXTURES, "constructor-source-taint"), config);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(boundary.length, 2);
  assert.equal(result.findings.length, 2);
  assert.ok(boundary.some((finding) => finding.message.includes('prop "defaultSource"')));
  assert.ok(boundary.some((finding) => finding.message.includes('prop "argument"')));
});

test("client boundaries inspect nested JSX child and attribute provenance", () => {
  const { findings } = analyze(path.join(FIXTURES, "jsx-container-taint"));
  const props = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expectedProps = ["direct", "fragment", "nested", "attribute", "spread"];
  assert.equal(props.length, expectedProps.length + 2);
  for (const name of expectedProps) {
    assert.equal(props.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(props.filter((f) => f.message.includes("rendered inside")).length, 2);
  for (const name of ["clean", "discarded", "ignored"]) {
    assert.ok(!props.some((f) => f.message.includes(`prop "${name}"`)), name);
  }
  assert.equal(byRule(findings, RULES.EXTERNAL_SINK).length, 0);
  assert.equal(byRule(findings, RULES.SERVER_ONLY_EXPORT).length, 0);
  assert.equal(findings.length, 7);
  for (const finding of findings) {
    assert.ok(finding.sources?.some((source) => /process\.env/.test(source)), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect conditional JSX branches and logical operands", () => {
  const { findings } = analyze(path.join(FIXTURES, "conditional-jsx-taint"));
  const props = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["trueBranch", "falseBranch", "and", "or", "nullish", "nested", "guard", "logicalGuard"];
  assert.equal(findings.length, 10);
  assert.equal(props.length, 10);
  for (const name of expected) {
    assert.equal(props.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(props.filter((f) => f.message.includes("rendered inside")).length, 2);
  for (const name of ["clean", "cleanLogical", "discarded", "ignored", "discardedJsx", "ignoredJsx", "discardedGuard", "discardedCondition"]) {
    assert.ok(!props.some((f) => f.message.includes(`prop "${name}"`)), name);
  }
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => /process\.env/.test(source)), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect wrapped JSX result values without discarded operands", () => {
  const { findings } = analyze(path.join(FIXTURES, "wrapped-jsx-taint"));
  const props = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["asserted", "satisfied", "nonNull", "awaited", "comma", "nested", "conditional", "attribute", "spread"];
  assert.equal(findings.length, 11);
  assert.equal(props.length, 11);
  for (const name of expected) {
    assert.equal(props.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(props.filter((f) => f.message.includes("rendered inside")).length, 2);
  for (const name of ["clean", "cleanAwait", "discarded", "discardedScalar", "ignored", "guard", "condition", "nestedDiscarded"]) {
    assert.ok(!props.some((f) => f.message.includes(`prop "${name}"`)), name);
  }
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect inline JSX arrays without discarded values", () => {
  const { findings } = analyze(path.join(FIXTURES, "array-jsx-taint"));
  const props = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["direct", "nested", "spread", "wrapped", "conditional", "logical", "attribute", "sparse", "multiple", "mixed"];
  assert.equal(findings.length, expected.length + 2);
  assert.equal(props.length, findings.length);
  for (const name of expected) {
    assert.equal(props.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(props.filter((f) => f.message.includes("rendered inside")).length, 2);
  for (const name of ["clean", "empty", "discarded", "ignored", "guard", "condition", "nestedDiscarded"]) {
    assert.ok(!props.some((f) => f.message.includes(`prop "${name}"`)), name);
  }
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect inline JSX object values without discarded values", () => {
  const { findings } = analyze(path.join(FIXTURES, "object-jsx-taint"));
  const props = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  const expected = ["direct", "nested", "spread", "wrapped", "conditional", "logical", "attribute", "array", "multiple", "scalar", "computed", "shorthand", "method"];
  assert.equal(findings.length, expected.length + 2);
  assert.equal(props.length, findings.length);
  for (const name of expected) {
    assert.equal(props.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(props.filter((f) => f.message.includes("spread")).length, 2);
  assert.equal(props.filter((f) => f.message.includes("rendered inside")).length, 1);
  for (const name of ["clean", "empty", "discarded", "ignored", "guard", "condition", "nestedDiscarded", "callback"]) {
    assert.ok(!props.some((f) => f.message.includes(`prop "${name}"`)), name);
  }
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect immediately invoked synchronous JSX returns", () => {
  const { findings } = analyze(path.join(FIXTURES, "iife-jsx-taint"));
  const expected = ["concise", "block", "expression", "branch", "nested", "wrapped", "attribute", "scalar"];
  assert.equal(findings.length, expected.length + 2);
  const props = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(props.length, findings.length);
  for (const name of expected) {
    assert.equal(props.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(props.filter((f) => f.message.includes("spread")).length, 1);
  assert.equal(props.filter((f) => f.message.includes("rendered inside")).length, 1);
  for (const name of ["clean", "callback", "nestedCallback", "discarded", "ignored", "generator", "parameterized", "asyncResult"]) {
    assert.ok(!props.some((f) => f.message.includes(`prop "${name}"`)), name);
  }
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect inline collection JSX returns", () => {
  const { findings } = analyze(path.join(FIXTURES, "collection-jsx-taint"));
  const expected = ["concise", "parenthesized", "parenthesizedFlat", "parameter", "block", "expression", "branch", "flat", "nested", "nestedCall", "wrapped", "attribute", "scalar"];
  assert.equal(findings.length, expected.length + 2);
  const props = byRule(findings, RULES.CLIENT_BOUNDARY_PROP);
  assert.equal(props.length, findings.length);
  for (const name of expected) {
    assert.equal(props.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(props.filter((f) => f.message.includes("spread")).length, 1);
  assert.equal(props.filter((f) => f.message.includes("rendered inside")).length, 1);
  for (const name of ["clean", "callback", "named", "forEach", "filter", "reduce", "discarded", "nestedCallback", "ignored", "generator", "asyncResult"]) {
    assert.ok(!props.some((f) => f.message.includes(`prop "${name}"`)), name);
  }
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("inspects inline JSX returned by string-literal bracket collection calls", () => {
  const result = analyze(path.join(FIXTURES, "bracket-collection-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const names = ["mapped", "flattened", "parenthesized", "branch", "nested", "attribute"];
  assert.equal(result.findings.length, names.length + 2);
  assert.equal(boundary.length, result.findings.length);
  for (const name of names) {
    assert.equal(boundary.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(boundary.filter((f) => f.message.includes("Sensitive values spread")).length, 1);
  assert.equal(boundary.filter((f) => f.message.includes("Sensitive value is rendered inside")).length, 1);
  for (const finding of boundary) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.sources.length <= 3);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect inline Array.from JSX mapper returns", () => {
  const { findings } = analyze(path.join(FIXTURES, "array-from-jsx-taint"));
  const names = ["concise", "bracket", "parenthesized", "block", "branch", "nested", "nestedCall", "attribute", "thisArg", "scalar"];
  assert.equal(findings.length, names.length + 2);
  assert.equal(byRule(findings, RULES.CLIENT_BOUNDARY_PROP).length, findings.length);
  for (const name of names) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(findings.filter((f) => f.message.includes("Sensitive values spread")).length, 1);
  assert.equal(findings.filter((f) => f.message.includes("Sensitive value is rendered inside")).length, 1);
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.sources.length <= 3);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect inline Array.of JSX values", () => {
  const { findings } = analyze(path.join(FIXTURES, "array-of-jsx-taint"));
  const names = ["direct", "bracket", "parenthesized", "later", "nested", "spread", "nestedCall", "mapper", "attribute", "scalar", "multiple"];
  assert.equal(findings.length, names.length + 2);
  assert.equal(byRule(findings, RULES.CLIENT_BOUNDARY_PROP).length, findings.length);
  for (const name of names) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(findings.filter((f) => f.message.includes("Sensitive values spread")).length, 1);
  assert.equal(findings.filter((f) => f.message.includes("Sensitive value is rendered inside")).length, 1);
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.sources.length <= 3);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("client boundaries inspect inline Array.from JSX iterable values", () => {
  const { findings } = analyze(path.join(FIXTURES, "array-from-values-jsx-taint"));
  const names = ["direct", "bracket", "parenthesized", "later", "nested", "spread", "nestedCall", "mapper", "attribute", "scalar", "multiple"];
  assert.equal(findings.length, names.length + 2);
  assert.equal(byRule(findings, RULES.CLIENT_BOUNDARY_PROP).length, findings.length);
  for (const name of names) {
    assert.equal(findings.filter((f) => f.message.includes(`prop "${name}"`)).length, 1, name);
  }
  assert.equal(findings.filter((f) => f.message.includes("Sensitive values spread")).length, 1);
  assert.equal(findings.filter((f) => f.message.includes("Sensitive value is rendered inside")).length, 1);
  for (const finding of findings) {
    assert.ok(finding.sources.some((source) => source.includes("process.env.PRIVATE_VALUE")), finding.message);
    assert.ok(finding.sources.length <= 3);
    assert.ok(finding.line > 0 && finding.column > 0);
  }
});

test("inspects literal-array concat JSX values without assuming custom concat semantics", () => {
  const fixture = path.join(FIXTURES, "array-concat-jsx-taint");
  const result = analyze(fixture);
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["receiver", "direct", "bracket", "parenthesized", "later", "nested", "spread",
    "receiverSpread", "nestedCall", "attribute", "scalar", "multiple"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    const finding = boundary.find((item) => item.message.includes(`prop "${prop}"`));
    assert.ok(finding, `missing concat JSX finding for ${prop}`);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal-array reverse JSX values without inspecting ignored arguments", () => {
  const result = analyze(path.join(FIXTURES, "array-reverse-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["reverse", "copied", "bracket", "copiedBracket", "parenthesized",
    "copiedParenthesized", "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    const findings = boundary.filter((item) => item.message.includes(`prop "${prop}"`));
    assert.equal(findings.length, 1, `expected one reverse JSX finding for ${prop}`);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal-array sort JSX values without treating comparator results as elements", () => {
  const result = analyze(path.join(FIXTURES, "array-sort-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["sort", "copied", "bracket", "copiedBracket", "parenthesized",
    "copiedParenthesized", "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple", "comparator", "copiedComparator"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    const findings = boundary.filter((item) => item.message.includes(`prop "${prop}"`));
    assert.equal(findings.length, 1, `expected one sort JSX finding for ${prop}`);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal-array flat JSX values without treating depth arguments as elements", () => {
  const result = analyze(path.join(FIXTURES, "array-flat-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["flat", "depth", "zero", "infinite", "bracket", "parenthesized",
    "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    const findings = boundary.filter((item) => item.message.includes(`prop "${prop}"`));
    assert.equal(findings.length, 1, `expected one flat JSX finding for ${prop}`);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal-array slice JSX values without treating index arguments as elements", () => {
  const result = analyze(path.join(FIXTURES, "array-slice-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["slice", "start", "end", "negative", "conservative", "bracket", "parenthesized",
    "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    const findings = boundary.filter((item) => item.message.includes(`prop "${prop}"`));
    assert.equal(findings.length, 1, `expected one slice JSX finding for ${prop}`);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal-array at JSX values without treating index arguments as elements", () => {
  const result = analyze(path.join(FIXTURES, "array-at-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["at", "positive", "zero", "negative", "conservative", "bracket", "parenthesized",
    "later", "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    const findings = boundary.filter((item) => item.message.includes(`prop "${prop}"`));
    assert.equal(findings.length, 1, `expected one at JSX finding for ${prop}`);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

for (const fixture of ["array-find-jsx-taint", "array-find-last-jsx-taint"]) {
  test(`inspects ${fixture} receiver values without invoking predicates or stored functions`, () => {
    const result = analyze(path.join(FIXTURES, fixture));
    const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
    const props = ["find", "conservative", "missingPredicate", "bracket", "parenthesized", "later",
      "nested", "spread", "nestedCall", "attribute", "scalar", "multiple"];
    assert.equal(boundary.length, props.length + 2);
    for (const prop of props) {
      assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
    }
    assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
    assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
    for (const finding of boundary) {
      assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
      assert.ok(finding.line > 0 && finding.column > 0);
      assert.ok((finding.sources?.length ?? 0) <= 3);
    }
  });
}

for (const fixture of ["array-with-jsx-taint"]) {
  test(`inspects ${fixture} receiver values without invoking stored functions or inspecting index arguments`, () => {
    const result = analyze(path.join(FIXTURES, fixture));
    const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
    const props = ["receiver", "replacement", "conservative", "outOfBounds", "bracket", "parenthesized",
      "nested", "spread", "nestedCall", "attribute", "scalar", "multiple", "negativeIndex", "spreadReceiver", "extraSpread", "missingReplacement"];
    assert.equal(boundary.length, props.length + 2);
    for (const prop of props) {
      assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
    }
    assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
    assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
    for (const finding of boundary) {
      assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
      assert.ok(finding.line > 0 && finding.column > 0);
      assert.ok((finding.sources?.length ?? 0) <= 3);
    }
  });
}

for (const fixture of ["array-fill-jsx-taint"]) {
  test(`inspects ${fixture} receiver values without invoking stored functions or inspecting range arguments`, () => {
    const result = analyze(path.join(FIXTURES, fixture));
    const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
    const props = ["receiver", "replacement", "conservative", "empty", "bracket", "parenthesized",
      "nested", "spread", "nestedCall", "attribute", "scalar", "multiple", "negativeRange", "spreadReceiver", "laterSpread", "missingValue", "emptyRange", "holes"];
    assert.equal(boundary.length, props.length + 2);
    for (const prop of props) {
      assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
    }
    assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
    assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
    for (const finding of boundary) {
      assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
      assert.ok(finding.line > 0 && finding.column > 0);
      assert.ok((finding.sources?.length ?? 0) <= 3);
    }
  });
}

test("inspects literal-array copyWithin receivers without treating indices as returned JSX", () => {
  const result = analyze(path.join(FIXTURES, "array-copy-within-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute",
    "conservative", "emptyRange", "negativeRange", "holes", "noArguments", "spreadArguments", "multiple", "scalar"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal-array toSpliced receivers and insertions without treating indices as returned JSX", () => {
  const result = analyze(path.join(FIXTURES, "array-to-spliced-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["receiver", "inserted", "laterInserted", "insertedSpread", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute",
    "conservative", "negativeRange", "holes", "noArguments", "spreadArguments", "multiple", "scalar"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});


test("inspects literal-array reducer returns and initial JSX without treating receiver elements as output", () => {
  const result = analyze(path.join(FIXTURES, "array-reduce-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["concise", "withoutInitial", "withoutInitialRight", "callbackSpreadInitial", "right", "block", "expression", "branch", "bracket", "bracketRight", "parenthesized",
    "initial", "initialRight", "initialLaterSpread", "nested", "nestedCall", "attribute", "multiple", "scalar"];
  assert.equal(boundary.length, props.length + 2);
  for (const prop of props) {
    assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.ok(boundary.some((finding) => /spread into/.test(finding.message)));
  assert.ok(boundary.some((finding) => /rendered inside/.test(finding.message)));
  for (const finding of boundary) {
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal-array filter receivers without treating predicates as returned JSX", () => {
  const result = analyze(path.join(FIXTURES, "array-filter-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar"];
  assert.equal(result.findings.length, props.length + 2);
  assert.equal(boundary.length, result.findings.length);
  for (const prop of props) {
    assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(boundary.filter((finding) => /spread into/.test(finding.message)).length, 1);
  assert.equal(boundary.filter((finding) => /rendered inside/.test(finding.message)).length, 1);
  for (const finding of boundary) {
    assert.ok(finding.sources.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources.length <= 3);
  }
});

test("inspects literal-array pop receivers without treating ignored arguments as returned JSX", () => {
  const result = analyze(path.join(FIXTURES, "array-pop-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar"];
  assert.equal(result.findings.length, props.length + 2);
  assert.equal(boundary.length, result.findings.length);
  for (const prop of props) {
    assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(boundary.filter((finding) => /spread into/.test(finding.message)).length, 1);
  assert.equal(boundary.filter((finding) => /rendered inside/.test(finding.message)).length, 1);
  for (const finding of boundary) {
    assert.ok(finding.sources.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources.length <= 3);
  }
});

test("inspects literal-array shift receivers without treating ignored arguments as returned JSX", () => {
  const result = analyze(path.join(FIXTURES, "array-shift-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar"];
  assert.equal(result.findings.length, props.length + 2);
  assert.equal(boundary.length, result.findings.length);
  for (const prop of props) {
    assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(boundary.filter((finding) => /spread into/.test(finding.message)).length, 1);
  assert.equal(boundary.filter((finding) => /rendered inside/.test(finding.message)).length, 1);
  for (const finding of boundary) {
    assert.ok(finding.sources.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources.length <= 3);
  }
});

test("inspects literal-array splice receivers without treating ignored arguments as returned JSX", () => {
  const result = analyze(path.join(FIXTURES, "array-splice-jsx-taint"));
  const boundary = byRule(result.findings, RULES.CLIENT_BOUNDARY_PROP);
  const props = ["receiver", "bracket", "parenthesized", "nested", "spread", "nestedCall", "attribute", "conservative", "holes", "multiple", "scalar", "noArguments", "zeroDelete", "spreadArguments", "bounded"];
  assert.equal(result.findings.length, props.length + 2);
  assert.equal(boundary.length, result.findings.length);
  for (const prop of props) {
    assert.equal(boundary.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(boundary.filter((finding) => /spread into/.test(finding.message)).length, 1);
  assert.equal(boundary.filter((finding) => /rendered inside/.test(finding.message)).length, 1);
  assert.equal(boundary.find((item) => item.message.includes('prop "bounded"'))?.sources.length, 3);
  for (const finding of boundary) {
    assert.ok(finding.sources.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources.length <= 3);
  }
});


test("inspects literal-array values/entries iterator JSX without inspecting keys or ignored inputs", () => {
  const findings = analyze(path.join(FIXTURES, "array-iterator-jsx-taint")).findings;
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

test("inspects literal-object values/entries JSX without keys or ignored arguments", () => {
  const findings = analyze(path.join(FIXTURES, "object-values-jsx-taint")).findings;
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

test("inspects literal Object.fromEntries tuple values without keys or ignored elements", () => {
  const findings = analyze(path.join(FIXTURES, "object-from-entries-jsx-taint")).findings;
  const props = ["literal", "bracket", "parenthesized", "nested", "nestedCall", "attribute", "multiple", "ignoredArgument"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 1);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 1);
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal Object.assign target and source JSX values", () => {
  const findings = analyze(path.join(FIXTURES, "object-assign-jsx-taint")).findings;
  const props = ["target", "source", "laterSource", "bracket", "parenthesized", "nested", "nestedCall", "literalSpread", "attribute", "multiple", "overwritten", "afterSpread"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 1);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 1);
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal Object integrity wrapper JSX values", () => {
  const findings = analyze(path.join(FIXTURES, "object-integrity-jsx-taint")).findings;
  const props = ["freeze", "seal", "preventExtensions", "bracket", "parenthesized", "array", "sealedArray", "fixedArray", "nested", "literalSpread", "attribute", "multiple"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 1);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 1);
  for (const finding of findings) {
    assert.equal(finding.ruleId, "rsc/client-boundary-prop");
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources?.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok((finding.sources?.length ?? 0) <= 3);
  }
});

test("inspects literal Promise combinator JSX values without invoking functions", () => {
  const findings = analyze(path.join(FIXTURES, "promise-combinator-jsx-taint")).findings;
  const props = ["all", "settled", "race", "any", "bracket", "parenthesized", "nested", "literalSpread", "attribute", "multiple"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 1);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 1);
  for (const finding of findings) {
    assert.equal(finding.ruleId, RULES.CLIENT_BOUNDARY_PROP);
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.sources.length <= 3);
  }
});

test("inspects Promise.resolve JSX inputs without invoking functions", () => {
  const findings = analyze(path.join(FIXTURES, "promise-resolve-jsx-taint")).findings;
  const props = ["direct", "awaited", "bracket", "parenthesized", "nested", "literalSpread", "attribute", "multiple", "combinator", "resolvedCombinator", "recursive"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 1);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 1);
  for (const finding of findings) {
    assert.equal(finding.ruleId, RULES.CLIENT_BOUNDARY_PROP);
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.sources.length <= 3);
  }
});


test("inspects Array constructor JSX values without invoking functions", () => {
  const findings = analyze(path.join(FIXTURES, "array-constructor-jsx-taint")).findings;
  const props = ["direct", "constructed", "parenthesized", "newParenthesized", "later", "nested", "spread", "nestedCall", "mapper", "attribute", "recursive", "multiple", "scalar", "scalarCall"];
  assert.equal(findings.length, props.length + 2);
  for (const prop of props) {
    assert.equal(findings.filter((item) => item.message.includes(`prop "${prop}"`)).length, 1, prop);
  }
  assert.equal(findings.filter((item) => /spread into/.test(item.message)).length, 1);
  assert.equal(findings.filter((item) => /rendered inside/.test(item.message)).length, 1);
  for (const finding of findings) {
    assert.equal(finding.ruleId, RULES.CLIENT_BOUNDARY_PROP);
    assert.ok(finding.line > 0 && finding.column > 0);
    assert.ok(finding.sources.some((source) => /PRIVATE_VALUE/.test(source)));
    assert.ok(finding.sources.length <= 3);
  }
});
