# Literal-array reverse JSX boundary inspection

Inspect inline JSX values preserved by literal-array `reverse()` and `toReversed()` calls when their result crosses a local client-component boundary. Reordering does not remove sensitive values.

- Recognize dot access, static string bracket access, and parenthesized callees and receivers. Require a literal array receiver after unwrapping parentheses.
- Inspect receiver elements using the existing JSX value inspector, including spreads, nested containers, and supported collection calls. Neither method invokes function-valued elements. Ignore call arguments for JSX inspection because these methods do not use them.
- Cover JSX attributes, spread props, and children. Preserve scalar taint, source provenance, finding locations, one finding per boundary input, the depth limit of 24, and the three-source cap. Traversal follows source order, not runtime reversal order.
- Clean values, empty arrays, uninvoked functions, and discarded comma operands must not introduce findings.
- Do not newly inspect custom receivers, identifier receivers, chained method receivers, or dynamic/concatenated method names. Runtime overrides, mutation tracking, and general type-aware collection analysis remain out of scope.
- Keep general expression taint, dependencies, configuration, and rule IDs unchanged. This is syntactic inspection and does not require executing `toReversed` on the host runtime.

Acceptance: analyzer and built-CLI regressions cover both methods, bracket/parenthesized forms, nested values/calls, spreads, attributes, children, scalar taint, clean/unsupported controls, ignored arguments, violation exit status 1, source locations, and capped provenance.
