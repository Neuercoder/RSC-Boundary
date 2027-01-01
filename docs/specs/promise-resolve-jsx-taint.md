# Promise.resolve JSX Taint

## Goal

Detect sensitive JSX passed through `Promise.resolve` at local client-component
prop, spread, and children boundaries, including awaited results. Resolving a
promise does not sanitize its value.

## Supported syntax and behavior

- Static dot or quoted-string bracket access on syntactic `Promise`, with
  parentheses allowed around receiver, callee, and argument.
- Inspect only an explicit, non-spread first argument; ignore extra arguments.
- Reuse boundary-local inspection of direct JSX, attributes, nested literal
  arrays/objects, literal spreads, wrappers, and already-supported inline
  collection expressions. Compose with nested `Promise.resolve` and literal
  Promise combinators.
- Preserve existing rule IDs, messages, finding locations, deduplication,
  traversal order, scalar taint behavior, configuration, depth limit (24), and
  provenance cap (3).

## Non-goals

No general asynchronous dataflow, stored JSX/container lookup, promise chaining,
thenable execution, function-valued input invocation, rejection-state modeling,
builtin shadowing/replacement analysis, or runtime/serialization simulation.
Dynamic methods, custom receivers, missing/spread-first arguments, and
`Promise.reject` do not gain JSX inspection. Other supported expressions retain
their existing semantics.

## Acceptance

Analyzer and built-CLI regressions cover direct and awaited JSX, syntax variants,
nested literals, attributes, literal spreads, compositional calls, deduplication,
and all three boundary kinds. Unsupported/clean cases add no findings. The CLI
exits 1 for the leaky fixture and retains sensitive-source provenance.
