# Literal-array copyWithin JSX boundary inspection

## Goal

Detect sensitive explicit JSX inputs carried by a literal array returned from
`Array.prototype.copyWithin(target, start, end?)` across a client boundary.

## Behavior

- Recognize dot and static-string bracket calls named `copyWithin`, including
  parenthesized callees and receivers, when the receiver unwraps to an array literal.
- Inspect every receiver element using existing JSX boundary inspection. Recurse
  through supported nested arrays, objects, spreads, JSX attributes/children, and
  supported collection calls.
- Remain conservative: do not evaluate indices, array length, copied ranges,
  overwritten elements, coercions, or runtime exceptions. Receiver inspection
  applies even with no arguments, spread arguments, empty ranges, or negative indices.
- Target, start, end, extra arguments, and spread arguments are not returned array
  values and must not be inspected as JSX. Existing scalar argument taint remains unchanged.
- Cover named props, spread props, and children. Preserve existing rule IDs,
  locations, one finding per boundary input, depth limit 24, and three-source cap.

## Controls and limits

Clean, empty, and sparse receivers remain clean. Stored function values are not
invoked, and discarded comma-expression operands are not returned values.
Identifier, custom, and chained receivers and dynamic/concatenated method names
remain outside this extension. This is boundary-local syntax inspection, not
general mutation tracking, type-aware method resolution, or runtime override detection.

## Verification

Analyzer and built-CLI regressions cover supported call forms, nesting, receiver
spreads, all boundary input forms, source metadata, conservative range handling,
and negative controls for index arguments, stored functions, and unsupported receivers.
Run `npm test`, `npm run lint`, and `git diff --check`.
