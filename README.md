# rsc-boundary

Static data-leak analyzer for Next.js / React Server Components (RSC).

Detects sensitive values (env secrets, DB records, session tokens, etc.)
flowing from server-only sources into RSC boundaries and client components.

## Quick start

```bash
npm install
npm run build
npm run scan -- <path>          # human-readable findings
npm run scan -- <path> --json   # findings as JSON (CI-friendly)
```

Exit codes: `0` = clean, `1` = findings, `2` = usage/runtime error.

## What it detects

| ruleId | What it flags |
| --- | --- |
| `rsc/client-boundary-prop` | Sensitive value passed as a prop/child to a local `"use client"` component |
| `rsc/server-only-export` | Server module exports a sensitive value (`export` of env-derived/DB-derived data) |
| `rsc/external-sink` | Sensitive value reaches `console.*`, `alert`, `postMessage` |
| `rsc/client-imports-server` | A `"use client"` file imports a server module (`server-only`, `db`, `prisma`, …) |

Sources tracked: `process.env.*`, sensitive names (`token`, `password`,
`secret`, `apiKey`, credentials, …), imports from server/db modules, data
source calls (`db.*`, `prisma.*`, `sql`, …), and per-request data
(`cookies()`, `headers()`, `draftMode()`). See the
[specification](docs/specs/core-taint-analysis.md) for the full rules.

## Configuration

Optional `.rscboundaryrc.json` / `rscboundary.config.json` at the scan root or
any parent directory — customize sources, external sinks, excludes, and
suppressions:

```jsonc
{
  "sources": { "serverModules": ["^server-only$", "lib/server"] },
  "pathAliases": { "@/*": ["./*"], "@ui/*": ["./src/components/*"] },
  "exclude": ["test/e2e"],
  "suppress": [{ "ruleId": "rsc/external-sink" }]
}
```

## Development

```bash
npm install
npm run build   # type-check + emit to dist/
npm test        # build + node:test suite (analyzer + CLI)
npm run lint    # eslint
```

Fixtures live in `test/fixtures/` (leaky / clean / member-read apps).
CI (`.github/workflows/ci.yml`) runs install, build, test, and lint.

## Documentation

- Immediately invoked function JSX returns: [spec](docs/specs/iife-jsx-taint.md) · [milestone](docs/milestones/2026-12-05-iife-jsx-taint.md)

- Behavior and CLI contract: [docs/specs/core-taint-analysis.md](docs/specs/core-taint-analysis.md)
- Import path-alias resolution (`@/*`): [docs/specs/path-alias-resolution.md](docs/specs/path-alias-resolution.md)
- Member JSX components (`<Foo.Bar>`): [docs/specs/member-jsx-components.md](docs/specs/member-jsx-components.md)
- Re-export traversal (barrel files): [docs/specs/re-export-traversal.md](docs/specs/re-export-traversal.md)
- Await / satisfies / shorthand passthrough: [docs/specs/await-satisfies-shorthand.md](docs/specs/await-satisfies-shorthand.md)
- Iteration / collection taint (`for...of`, `.map` callbacks, `.push` mutation): [docs/specs/iteration-collection-taint.md](docs/specs/iteration-collection-taint.md)
- Assignment-operator taint (`&&=`, `||=`, `+=` element targets, assignment-expression results): [docs/specs/assignment-taint.md](docs/specs/assignment-taint.md)
- Comma-expression result taint: [docs/specs/comma-expression-taint.md](docs/specs/comma-expression-taint.md)
- Computed object-key taint: [docs/specs/computed-object-key-taint.md](docs/specs/computed-object-key-taint.md)
- Arithmetic and bitwise expression-result taint: [docs/specs/arithmetic-bitwise-taint.md](docs/specs/arithmetic-bitwise-taint.md)
- Arithmetic and bitwise compound assignments: [docs/specs/compound-arithmetic-taint.md](docs/specs/compound-arithmetic-taint.md)
- Tagged-template callee taint: [docs/specs/tagged-template-callee-taint.md](docs/specs/tagged-template-callee-taint.md)
- Object method and getter return taint: [docs/specs/object-callable-return-taint.md](docs/specs/object-callable-return-taint.md)
- Concise arrow return taint: [docs/specs/concise-arrow-return-taint.md](docs/specs/concise-arrow-return-taint.md)
- Function-valued object-property return taint: [docs/specs/property-callable-return-taint.md](docs/specs/property-callable-return-taint.md)
- Functional return taint (IIFEs, `.map`, `.flatMap`): [docs/specs/functional-return-taint.md](docs/specs/functional-return-taint.md)
- Milestone tracker: [docs/milestones/](docs/milestones/)

## Current status

Implemented milestones **2026-09-03 — Core AST Taint Engine** (CLI, analyzer,
config, tests, CI), **2026-09-04 — Path Alias Resolution** (`@/` and custom
tsconfig-style import aliases, default `"@/*": ["./*"]`), and **2026-09-06 —
Member JSX Components** (compound tags like `<Card.Header>` and
`<Panel.Item>` are now treated as client-component boundaries), and
**2026-09-07 — Re-export Traversal** (barrel `export *` / `export { x }
from` / `export * as ns` chains resolve across files, cycle-safe), and
**2026-09-13 — Await / Satisfies / Shorthand Passthrough** (`await`,
`satisfies`, and `{ shorthand }` objects are transparent to taint), and
**2026-09-14 — Iteration / Collection Taint** (`for...of` / `for...in`
loop variables, `.map`-style callback element parameters, and
`.push`-style mutating calls propagate taint), and **2026-10-14 — Assignment
Taint** (`&&=` / `||=` target propagation, element-access `+=`, and assignment
expression results). Assignment-taint behavior and limitations are documented
in the linked spec and milestone. Known limitation (see spec §11): cross-module
type-aware dataflow is not yet covered.

Latest milestone: [inline collection JSX boundary inspection](docs/milestones/2026-12-06-collection-jsx-taint.md) ([specification](docs/specs/collection-jsx-taint.md)).

Client boundaries now inspect sensitive JSX returned by inline synchronous
`map` and `flatMap` callbacks, including block returns and nested containers.
Public returns, discarded JSX, uninvoked nested functions, and callbacks to
other methods remain clean. This is boundary-local syntactic inspection, not
type-aware collection analysis.

Previous milestone: [immediately invoked function JSX boundary inspection](docs/milestones/2026-12-05-iife-jsx-taint.md) ([specification](docs/specs/iife-jsx-taint.md)).

Boundary inspection also follows JSX returned by parameterless synchronous
inline functions invoked without arguments.

Earlier milestone: [inline object JSX boundary inspection](docs/milestones/2026-12-04-object-jsx-taint.md) ([specification](docs/specs/object-jsx-taint.md)).

Client boundaries now also inspect sensitive JSX in inline object property values,
nested object/array containers, and object spreads, preserving existing scalar
object taint and public/discarded/guard-only controls.

Previous milestone: [inline array JSX boundary inspection](docs/milestones/2026-12-03-array-jsx-taint.md) ([specification](docs/specs/array-jsx-taint.md)).

Client boundaries now inspect sensitive JSX inside inline arrays, including
nested arrays and spreads, without flagging public arrays, discarded values,
or JSX arrays used only as guards. Analyzer and built-CLI regressions pass.

Earlier milestone: [wrapped JSX boundary inspection](docs/milestones/2026-12-01-wrapped-jsx-taint.md) ([specification](docs/specs/wrapped-jsx-taint.md)).

Explicit JSX inspection at local client boundaries now follows `as`, `satisfies`,
non-null assertions, `await`, and comma result expressions, including nested
wrappers. Public markup, discarded operands, void results, and JSX truthiness
guards remain clean. Verified with 71 passing tests, build, and lint.

Earlier milestone: [conditional JSX boundary inspection](docs/milestones/2026-11-30-conditional-jsx-taint.md) ([specification](docs/specs/conditional-jsx-taint.md)).

Explicit JSX inspection at local client boundaries now follows ternary branches
and short-circuit expressions (`&&`, `||`, and `??`), including nested containers.
Sensitive conditions and values retain source provenance; public markup,
discarded comma values, and void results remain clean. Inspection is conservative
across branches and boundary-local, with the existing depth limit.
Verified with 69 passing tests, build, and lint.

Earlier milestone: [nested JSX boundary inspection](docs/milestones/2026-11-29-jsx-container-taint.md) ([specification](docs/specs/jsx-container-taint.md)).

Sensitive children, attributes, and spreads inside explicit JSX elements and
fragments passed to local client components are detected. Public markup,
comments, discarded comma operands, and void results remain clean.
Verified with 67 passing tests, build, and lint.

Earlier milestone: [constructor-source taint](docs/milestones/2026-11-28-constructor-source-taint.md) ([specification](docs/specs/constructor-source-taint.md)).

Configured data sources are recognized in constructor invocations as well as
calls and tagged templates. Sensitive arguments keep their provenance; public
constructors and discarded results stay clean.
Verified with 65 passing tests, build, and lint.

Earlier milestone: [delete-result taint](docs/milestones/2026-11-27-delete-result-taint.md) ([specification](docs/specs/delete-result-taint.md)).

Sensitive deletion results retain provenance across client props, external sinks,
and server exports. Public properties and discarded results stay clean.
Verified with 62 passing tests, build, and lint.

Earlier milestone: [process environment source recognition](docs/milestones/2026-11-26-process-env-access.md) ([specification](docs/specs/process-env-access.md)).

Static bracket access to `process["env"]` is recognized alongside `process.env`, while unrelated process metadata stays clean.

Earlier milestone: [suppression selector validation](docs/milestones/2026-11-25-suppression-validation.md) ([specification](docs/specs/suppression-validation.md)).
Malformed entries can no longer silently hide findings; valid suppression
matching is unchanged. Verification: 58 passing tests, build, and lint.

Earlier milestone: [element-access key taint](docs/milestones/2026-11-24-element-key-taint.md) ([specification](docs/specs/element-key-taint.md)).

Computed object/array lookups preserve sensitive-key provenance, including optional access and composed keys. Public lookups, discarded values, and void results stay clean. Verified with 55 passing tests, build, and lint.

Earlier milestone: [comparison-result taint](docs/milestones/2026-11-22-comparison-result-taint.md) ([specification](docs/specs/comparison-result-taint.md)).

Earlier milestone: [typeof-result taint](docs/milestones/2026-11-21-typeof-result-taint.md) ([specification](docs/specs/typeof-result-taint.md)).

Earlier milestone: [functional return taint](docs/milestones/2026-11-20-functional-return-taint.md) ([specification](docs/specs/functional-return-taint.md)).

Previous milestone: [function-valued object-property return taint](docs/milestones/2026-11-19-property-callable-return-taint.md) ([specification](docs/specs/property-callable-return-taint.md)).

Earlier milestone: [concise arrow return taint](docs/milestones/2026-11-18-concise-arrow-return-taint.md) ([specification](docs/specs/concise-arrow-return-taint.md)).

Earlier milestone: [object method and getter return taint](docs/milestones/2026-11-17-object-callable-return-taint.md) ([specification](docs/specs/object-callable-return-taint.md)).

Earlier milestone: [tagged-template callee taint](docs/milestones/2026-11-16-tagged-template-callee-taint.md) ([specification](docs/specs/tagged-template-callee-taint.md)).

Earlier milestone: [arithmetic and bitwise compound-assignment taint](docs/milestones/2026-11-15-compound-arithmetic-taint.md) ([specification](docs/specs/compound-arithmetic-taint.md)).

Earlier milestone: [arithmetic and bitwise expression-result taint](docs/milestones/2026-11-14-arithmetic-bitwise-taint.md) ([specification](docs/specs/arithmetic-bitwise-taint.md)).

Earlier milestone: [comma-expression result taint](docs/milestones/2026-11-11-comma-expression-taint.md) ([specification](docs/specs/comma-expression-taint.md)).

Earlier milestone: [computed object-key taint](docs/milestones/2026-11-08-computed-object-key-taint.md) ([specification](docs/specs/computed-object-key-taint.md)).

Earlier milestone: [destructuring-assignment taint](docs/milestones/2026-11-04-destructuring-assignment-taint.md) ([specification](docs/specs/destructuring-assignment-taint.md)).

## Array.from JSX mapper milestone

The [Array.from milestone](docs/milestones/2026-12-08-array-from-jsx-taint.md)
and [spec](docs/specs/array-from-jsx-taint.md) extend boundary-local inspection
to sensitive JSX returned by inline synchronous mappers in `Array.from(items,
mapper)` and quoted bracket equivalents. The mapper is the second argument;
named, async and generator callbacks remain outside this inspection.

## Array.of JSX values milestone

The [Array.of milestone](docs/milestones/2026-12-09-array-of-jsx-taint.md)
and [spec](docs/specs/array-of-jsx-taint.md) extend boundary-local inspection to
sensitive JSX carried by `Array.of(...)` and `Array["of"](...)`. Nested values,
spread arguments and inline collection mapper results are inspected without
executing function-valued arguments or changing general expression taint.

## Mapper-free Array.from JSX values milestone

The [milestone](docs/milestones/2026-12-10-array-from-values-jsx-taint.md)
and [spec](docs/specs/array-from-values-jsx-taint.md) extend boundary-local
inspection to inline JSX carried by `Array.from(iterable)` without a mapper,
including static bracket access and parenthesized callees. Nested containers,
spreads, and supported collection calls are inspected. Mapper-supplied calls
continue to inspect mapper returns rather than discarded input JSX. Function
values, dynamic keys, and spread call arguments are not newly inspected.

Literal-array `concat` JSX boundary inspection is implemented: receiver elements
and concatenated inline values are checked for sensitive JSX, including static
bracket access, parenthesized forms, and spread arguments. String/custom receivers
and dynamic method names are not newly inspected. See
[the milestone](docs/milestones/2026-12-11-array-concat-jsx-taint.md) and
[the specification](docs/specs/array-concat-jsx-taint.md).

## Literal-array reverse JSX values milestone

The [milestone](docs/milestones/2026-12-12-array-reverse-jsx-taint.md) and
[spec](docs/specs/array-reverse-jsx-taint.md) extend boundary-local inspection to
sensitive JSX preserved by literal-array `reverse()` and `toReversed()` calls.
Static bracket access, parenthesized forms, spreads, and nested values are
supported. Ignored call arguments and function-valued elements are not inspected.
Custom, identifier, and chained receivers, along with dynamic method names,
remain outside this extension.

## Literal-array sort JSX boundary inspection

Inline JSX preserved by literal-array `sort()` and `toSorted()` results is inspected at local client boundaries, including static bracket access, parenthesized forms, nested values, and spreads. Comparator return values are not array elements; function-valued elements are not invoked. Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension.

See [the milestone](docs/milestones/2026-12-13-array-sort-jsx-taint.md) and [the specification](docs/specs/array-sort-jsx-taint.md).

## Literal-array flat JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `flat()` results, including nested containers, spreads, static bracket access, and parenthesized forms.
- Nested JSX stays visible at zero, finite, and infinite flattening depths. Depth and extra arguments are not result elements; function-valued elements are not invoked. Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension.
- See [milestone](docs/milestones/2026-12-14-array-flat-jsx-taint.md) and [spec](docs/specs/array-flat-jsx-taint.md).

## Literal-array slice JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `slice()` results, including nested containers, spreads, static bracket access, and parenthesized forms.
- Inspection conservatively includes every receiver element without evaluating start/end indices, even for an empty selected range. Arguments are not result elements; function-valued elements are not invoked. Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension.
- See [milestone](docs/milestones/2026-12-15-array-slice-jsx-taint.md) and [spec](docs/specs/array-slice-jsx-taint.md).

## Literal-array at JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `at()` results, including nested containers, spreads, static bracket access, and parenthesized forms.
- Inspection conservatively includes every receiver element without evaluating indices, even for out-of-bounds selections. Arguments are not result elements; function-valued elements are not invoked. Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension.
- See [milestone](docs/milestones/2026-12-16-array-at-jsx-taint.md) and [spec](docs/specs/array-at-jsx-taint.md).

## Literal-array find / findLast JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `find()` and `findLast()` results, including nested containers, spreads, static bracket access, and parenthesized forms.
- Inspection conservatively includes every receiver element without evaluating predicates, even if no element would match. Predicate results and other arguments are not result elements; function-valued elements are not invoked. Identifier/custom/chained receivers, dynamic method names, and index-returning methods remain outside this syntax-level extension.
- See [milestone](docs/milestones/2026-12-17-array-find-jsx-taint.md) and [spec](docs/specs/array-find-jsx-taint.md).

## Literal-array with JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `with()` results, including retained receiver elements and the second positional replacement argument, static bracket access, parenthesized forms, and nested values.
- Inspection is conservative: indices and runtime exceptions are not evaluated, so overwritten receiver elements and out-of-bounds calls can still produce findings. Index/extra arguments are not inspected as JSX result values, and function-valued elements/replacements are not invoked. A spread in either of the first two argument positions prevents positional replacement inspection; receiver inspection still applies. Existing scalar taint propagation is unchanged.
- Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension. See [milestone](docs/milestones/2026-12-18-array-with-jsx-taint.md) and [spec](docs/specs/array-with-jsx-taint.md).

## Literal-array fill JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `fill()` results, including receiver elements and the first positional fill value, static bracket access, parenthesized forms, and nested values.
- Inspection is conservative: lengths and overwrite ranges are not evaluated, so overwritten receiver elements, empty receivers, and empty ranges can still produce findings. Range/extra arguments are not inspected as JSX result values, and function-valued elements/fill values are not invoked. A leading spread prevents positional fill-value inspection; receiver inspection still applies. Later spreads do not affect the first argument. Existing scalar taint propagation is unchanged.
- Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension; mutation of stored arrays is not tracked. See [milestone](docs/milestones/2026-12-19-array-fill-jsx-taint.md) and [spec](docs/specs/array-fill-jsx-taint.md).

## Literal-array copyWithin JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `copyWithin()` results, including nested containers, receiver spreads, static bracket access, and parenthesized forms.
- Inspection conservatively includes every receiver element without evaluating copied ranges or overwritten values, including calls with missing/spread arguments or empty/negative ranges. Target/start/end and extra arguments are not inspected as JSX result values; stored functions are not invoked. Existing scalar taint propagation is unchanged.
- Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension; mutation of stored arrays is not tracked. See [milestone](docs/milestones/2026-12-20-array-copy-within-jsx-taint.md) and [spec](docs/specs/array-copy-within-jsx-taint.md).

## Literal-array toSpliced JSX boundary inspection

- Local client boundaries inspect inline JSX carried by literal-array `toSpliced()` results, including receiver values, positional insertions, spread insertions, nested containers, static bracket access, and parenthesized forms.
- Inspection conservatively includes all receiver values without evaluating deleted ranges or indices. Start/deleteCount arguments are not inspected as JSX result values. A spread in either of the first two positions prevents insertion inspection; receiver inspection still applies. Function-valued elements and insertions are not invoked; existing scalar taint is unchanged.
- Identifier/custom/chained receivers and dynamic method names remain outside this syntax-level extension. See [milestone](docs/milestones/2026-12-21-array-to-spliced-jsx-taint.md) and [spec](docs/specs/array-to-spliced-jsx-taint.md).

## Literal-array reducer JSX boundary inspection

- Local client boundaries inspect explicit JSX returned by synchronous inline `reduce`/`reduceRight` callbacks and carried by known positional initial values, including nested containers, quoted-string bracket access, and parenthesized forms.
- Inspection conservatively considers initial values and every explicit callback return without executing the reducer. Receiver elements are not assumed to be returned; stored/nested/returned functions are not invoked. Existing scalar taint propagation is unchanged.
- Accumulator/element parameter binding, identifier/custom/chained receivers, stored callbacks, async/generator returns, template-literal/dynamic method names, and spread-hidden initial values are outside this syntax-level extension. See [milestone](docs/milestones/2026-12-22-array-reduce-jsx-taint.md) and [spec](docs/specs/array-reduce-jsx-taint.md).

## Literal-array filter JSX boundary inspection

- Local client boundaries inspect JSX carried by literal-array `filter()` receivers, including nested containers, static quoted-string bracket access, and parenthesized forms.
- Inspection conservatively includes every receiver element without executing predicates, even an always-false predicate. Predicate returns, `thisArg`, and extra arguments are not treated as returned JSX; function-valued elements are not invoked. Existing scalar taint is unchanged.
- Predicate parameter binding, identifier/custom/chained receivers, and dynamic/template-literal method names remain outside this syntax-level extension. See [milestone](docs/milestones/2026-12-23-array-filter-jsx-taint.md) and [spec](docs/specs/array-filter-jsx-taint.md).

## Literal-array pop/shift JSX boundary inspection

- Local client boundaries inspect JSX carried by literal-array `pop()` and `shift()` results, including nested containers, static quoted-string bracket access, and parenthesized forms.
- Inspection conservatively includes every receiver element, even a non-selected one, without modeling endpoint selection or mutation. Ignored arguments are not treated as returned JSX, function-valued elements are not invoked, and existing scalar taint is unchanged.
- Identifier/custom/chained receivers and dynamic/template-literal method names remain outside this syntax-level extension. See [milestone](docs/milestones/2026-12-24-array-pop-shift-jsx-taint.md) and [spec](docs/specs/array-pop-shift-jsx-taint.md).

## Literal-array iterator JSX boundary inspection

- Local client boundaries inspect JSX carried by literal-array `values()` and `entries()` iterators, including nested containers, static quoted-string bracket access, and parenthesized forms.
- Receiver values are inspected without executing iteration. Ignored call arguments and index-only `keys()` results are not treated as yielded JSX; function-valued elements are not invoked. Existing scalar taint is unchanged.
- Identifier/custom/chained receivers and dynamic/template-literal method names remain outside this syntax-level extension. See [milestone](docs/milestones/2026-12-26-array-iterator-jsx-taint.md) and [spec](docs/specs/array-iterator-jsx-taint.md).

## Literal-object values/entries JSX boundary inspection

- Local client boundaries inspect JSX carried by inline `Object.values({...})` and `Object.entries({...})` calls, including nested containers, spreads, static quoted-string bracket access, and parenthesized forms.
- Only the literal-object first argument is inspected. Extra arguments, spread call arguments, and `Object.keys()` are not treated as returned JSX; function-valued JSX properties are not invoked. Existing scalar object taint is unchanged.
- Identifier/array/custom inputs, dynamic method names, builtin shadowing, and exact object enumeration are outside this syntax-level extension. See [milestone](docs/milestones/2026-12-27-object-values-jsx-taint.md) and [spec](docs/specs/object-values-jsx-taint.md).

## Literal Object.assign JSX boundary inspection

- Local client boundaries inspect JSX carried by inline literal-object targets and sources of `Object.assign`, including nested containers, literal property spreads, static quoted-string bracket access and parenthesized forms.
- A literal-object target is required. Explicit object sources are inspected in order, including after skipped spread call arguments; stored objects, array/non-object inputs and call spreads are not expanded. Function-valued properties and methods are not invoked. Existing scalar taint is unchanged.
- This is conservative syntax-level inspection: overwritten values may still report, and mutation, getters, property enumerability, builtin shadowing and exact runtime construction are not modeled. See [milestone](docs/milestones/2026-12-29-object-assign-jsx-taint.md) and [spec](docs/specs/object-assign-jsx-taint.md).

## Literal Object integrity wrapper JSX boundary inspection

- Local client boundaries inspect JSX carried by literal objects and arrays passed to `Object.freeze`, `Object.seal`, and `Object.preventExtensions`: mutation restrictions do not sanitize values.
- Supports static dot/quoted-bracket access, parenthesized forms, nested containers, literal spreads, JSX attributes, props, and children. Only the explicit literal first argument is inspected; stored identifiers, dynamic/custom receivers, spread arguments, and additional arguments are not expanded. Function-valued properties are not invoked.
- Existing scalar analysis is unchanged; runtime identity, descriptors, builtin replacement/shadowing, and mutation are not modeled. See [milestone](docs/milestones/2026-12-30-object-integrity-jsx-taint.md) and [spec](docs/specs/object-integrity-jsx-taint.md).

## Literal Promise combinator JSX boundary inspection

- Boundary inspection follows JSX inside explicit literal-array inputs to `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`, including awaited results, static bracket access, and parenthesized calls.
- Reuses nested literal-container traversal for client-component props, spreads, and children without invoking function-valued elements. Stored iterables, dynamic/custom receivers, spread-only calls, extra arguments, and other Promise methods are not newly inspected.
- This is conservative value-flow inspection, not promise execution, rejection/timing analysis, or a React serialization guarantee. Existing scalar analysis and builtin-shadowing limitations are unchanged. See [milestone](docs/milestones/2026-12-31-promise-combinator-jsx-taint.md) and [spec](docs/specs/promise-combinator-jsx-taint.md).

## Promise.resolve JSX boundary inspection

- Boundary inspection follows JSX through the explicit, non-spread first argument to `Promise.resolve`, including awaited results, static dot/quoted-bracket access, and parenthesized forms.
- Reuses nested literal-container and supported inline-expression traversal for client-component props, spreads, and children, including nested resolve/combinator calls. Extra arguments are ignored and function-valued inputs are not invoked.
- Stored JSX/container lookup, dynamic/custom receivers, spread-first calls, `Promise.reject`, promise chaining, builtin shadowing, and thenable execution are outside this extension; scalar analysis is unchanged. See [milestone](docs/milestones/2027-01-01-promise-resolve-jsx-taint.md) and [spec](docs/specs/promise-resolve-jsx-taint.md).


## Array constructor JSX boundary inspection

The [Array constructor milestone](docs/milestones/2027-01-02-array-constructor-jsx-taint.md)
adds boundary-local inspection of sensitive JSX carried by `Array(...)` and
`new Array(...)`, including parenthesized constructors, nested literal values,
inline spreads, JSX attributes, and supported inline collection expressions.
Function-valued elements are not invoked; empty arrays and numeric lengths add no
JSX findings. Constructor aliases, custom/qualified receivers, stored JSX lookup,
and runtime array construction are outside this syntax-level inspection.
