# Literal-array toSpliced JSX boundary inspection

## Goal

Detect sensitive explicit JSX inputs carried by a literal-array `toSpliced`
result across a local client boundary.

## Behavior

- Recognize dot and static-string bracket calls named `toSpliced`, including
  parenthesized callees and receivers, when the receiver unwraps to an array literal.
- Conservatively inspect all receiver elements without evaluating start indices,
  deletion counts, array lengths, coercions, or runtime exceptions. This applies
  with no arguments, spread arguments, negative indices, and even deleted values.
- When the first two arguments are present and neither is a spread, inspect all
  insertion arguments from the third onward, including spread insertions.
- Do not inspect start or deleteCount as returned JSX. If either of those slots is
  a spread, insertion positions are unknown and only the receiver is inspected.
  Existing scalar argument taint is unchanged.
- Reuse recursive boundary inspection for supported nested containers, spreads,
  collection calls, explicit JSX attributes/children, named props, spread props,
  and children. Do not invoke function-valued elements or insertions.
- Preserve rule IDs, source locations, one finding per boundary input, depth
  limit 24, and the three-source cap.

## Controls and limits

Clean, empty, and sparse receivers with clean insertions remain clean. Discarded
comma-expression operands are not returned values. Identifier, custom, and chained
receivers and dynamic/concatenated method names remain unsupported. This extension
is boundary-local syntax inspection, not mutation tracking, type-aware resolution,
or runtime override detection. Receiver inspection can report values that would
actually be deleted at runtime; unknown argument spreads can hide insertions.

## Verification

Analyzer and built-CLI regressions cover receiver and insertion values, static call
forms, nested containers/calls, spreads, all boundary input forms, bounded source
metadata, conservative selection, and negative controls. Run `npm test`,
`npm run lint`, and `git diff --check`.
