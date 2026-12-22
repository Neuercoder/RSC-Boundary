# Literal-array reducer JSX boundary inspection

## Goal

Detect sensitive explicit JSX values returned by inline `reduce` and
`reduceRight` callbacks or carried by their initial values when passed across a
local client-component boundary.

## Supported syntax and behavior

- Recognize dot and quoted-string bracket calls on literal arrays, including
  parenthesized receivers, callees, and callbacks.
- Inspect synchronous inline arrow/function-expression callback returns with the
  existing JSX return walker. Support concise bodies and explicit return
  statements; skip returns inside nested functions and do not invoke returned
  functions. Async and generator callback returns are outside this inspection.
- Inspect the second positional argument as a possible result when neither of
  the first two arguments is spread. A later spread does not change that slot.
- Reuse recursive boundary inspection for nested objects, arrays, spreads,
  collection calls, JSX attributes, and children. Apply at named props, spread
  props, and children of local client components.
- Do not inspect receiver elements as returned JSX: a reducer can discard them.
  Existing scalar taint propagation remains unchanged.
- Keep rule IDs, finding locations, one finding per boundary input, depth limit
  24, and the three-source cap unchanged.

## Limits

This is syntax inspection, not reducer execution. Initial values and all explicit
callback returns are inspected conservatively, even if they cannot be the final
result at runtime. No accumulator/element parameter binding, iteration count,
array emptiness, callback reachability, or runtime overrides are evaluated.
Identifier, custom, and chained receivers; stored callbacks; template-literal/dynamic/concatenated
method names; and initial values hidden in spread arguments are unsupported.
Extra arguments after the initial value are not returned values.

## Verification

A dedicated fixture and regression test cover both reducer methods, supported
call shapes, explicit/concise/branching returns, initial values, nested JSX,
source provenance, locations, deduplication, and negative controls for every
unsupported call shape and discarded/non-returned JSX. Run `npm test`,
`npm run lint`, and `git diff --check`.
