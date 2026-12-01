# Wrapped JSX boundary inspection

## Behavior
At existing local client-component boundary inspection sites, unwrap parentheses,
TypeScript `as` and `satisfies` expressions, non-null assertions, and `await`
before inspecting explicit JSX. For comma expressions inspect only the right-hand
result, recursively handling chained commas and nested wrappers.

Apply this to props, spreads, and rendered children, including JSX nested in
attributes and conditional branches. Preserve the existing boundary rule,
messages, environment-source provenance, valid locations, and at most one
finding per boundary input.

## Clean controls and limits
Public JSX remains clean. Do not inspect discarded comma operands, void
operands, or JSX used only as a truthiness guard or ternary condition.
Retain the depth limit of 24 and three-source cap.

This is boundary-local inspection, not general JSX taint propagation. Stored JSX
aliases, helper-returned JSX, JSX hidden inside object properties, angle-bracket
type assertions, and cross-module rendering remain out of scope. No changes to
exports, external sinks, configuration, dependencies, or general taint evaluation.

## Acceptance
The wrapped-JSX fixture yields exactly 11 client-boundary findings: nine named
props and two rendered children. All retain `process.env.PRIVATE_VALUE`
provenance and valid locations. Eight clean controls produce no findings.
The built CLI emits the same 11 JSON findings, no other rules, and exits 1.
