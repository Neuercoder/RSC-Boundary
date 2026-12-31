# Literal Promise combinator JSX boundary inspection

## Goal

Detect sensitive JSX carried by inline array arguments to `Promise.all`,
`Promise.allSettled`, `Promise.race`, and `Promise.any` at local client-component
prop, spread, and children boundaries, including awaited results.

## Supported syntax and behavior

- Recognize syntactic `Promise` receivers using static dot or quoted-string
  bracket access. Unwrap parentheses around receiver, callee, and first argument.
- Inspect only an explicit, non-spread first argument that unwraps to an array
  literal. Extra arguments are not fulfillment values and are ignored.
- Reuse boundary-local traversal for nested literal containers, literal spreads,
  JSX attributes/children, and supported inline collection expressions.
- Conservatively inspect every candidate value: combinators may preserve values
  directly, as array elements, or inside settlement records. This is not a
  runtime model of ordering, rejection, timing, reachability, or serialization.
- Do not invoke function-valued elements. Do not add support for stored iterable
  identifiers, dynamic method names, custom receivers, missing arguments,
  spread-only calls, non-array inputs, or other Promise methods.

## Compatibility and limits

No changes to scalar taint, rules, messages, finding locations, deduplication,
traversal order, cross-module dataflow, or configuration. Preserve the existing
24-level depth limit and three-source provenance cap. Builtin shadowing and
replacement, promise chaining, and precise fulfillment/rejection states remain
out of scope. In particular, this inspection is a conservative taint heuristic,
not a claim that every combinator result can be rendered or serialized by React.

## Acceptance

Analyzer and built-CLI regressions cover all four methods, bracket/parenthesized
forms, nested arrays/objects, literal spreads, attributes, deduplication, props,
spread boundaries, and children. Clean/unsupported cases produce no additional
findings. The CLI exits with code 1 and existing provenance for the leaky fixture.
