# Literal-array splice JSX boundary inspection

## Goal

Detect sensitive inline JSX carried by the removed-elements array returned by a
literal-array `splice()` call across a local client-component boundary.

## Behavior

- Recognize dot and quoted-string bracket calls named `splice`, including
  parenthesized receivers and callees. Require a literal-array receiver after
  unwrapping parentheses.
- Conservatively inspect every receiver element, without evaluating the start,
  delete count, or runtime selection. Even zero deletions and omitted arguments
  can produce findings; this matches existing conservative `slice`/`at` handling.
- Recursively inspect nested arrays, objects, spreads, supported collection calls,
  and JSX attributes. Cover named props, spread props, and rendered children.
- Do not inspect any call arguments as returned JSX: start and deleteCount are
  controls, and inserted values mutate the receiver but are not returned. Ignore
  argument spreads and function bodies as returned JSX too. Existing scalar taint
  behavior is unchanged.
- Preserve rule IDs, locations, per-input deduplication, traversal order, depth
  limit 24, and the three-source cap.

## Limits

Boundary-local syntax inspection only; no mutation tracking, runtime override
modeling, type-aware resolution, identifier/custom/chained receivers, or dynamic,
template-literal, or concatenated method expressions. Exact removed-element
selection is not modeled. Clean, empty, and sparse arrays, discarded comma
operands, and function-valued elements do not introduce boundary JSX findings.
No dependency or configuration changes.

## Verification

Dedicated analyzer and built-CLI regressions cover supported call forms, nested
containers/calls, spreads, attributes, all boundary input forms, conservative
selection, ignored arguments and insertions, clean/unsupported controls, scalar
taint, provenance, locations, deduplication, and bounded sources. Both regressions
fail before the implementation. Run `npm test`, `npm run lint`, and
`git diff --check`.
