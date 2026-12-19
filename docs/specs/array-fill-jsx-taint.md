# Literal-array fill JSX boundary inspection

## Goal

Detect sensitive inline JSX carried by literal-array `fill(value, start?, end?)` results at local client-component boundaries.

## Supported behavior

- Recognize dot and static-string bracket calls, including parenthesized callees and receivers, only when the receiver unwraps to an array literal.
- Conservatively inspect every receiver element and the first positional argument using existing JSX boundary inspection. Do not evaluate array length, overwrite ranges, or runtime behavior. Overwritten elements, empty receivers, and empty ranges can therefore still produce findings.
- Inspect the fill value only when the first argument exists and is not spread syntax. A leading spread makes its position unknown; receiver inspection still applies. Later arguments, including spreads, do not change the first positional argument.
- Support nested containers, spreads within values, supported collection calls, props, spread props, children, and nested JSX attributes.
- Do not invoke function-valued elements or fill values. Do not inspect start/end or extra arguments as returned JSX values. Existing scalar taint propagation remains unchanged, including its treatment of call arguments.
- Preserve one finding per boundary input, existing source locations, depth limit 24, and three-source cap.

## Controls and limits

Clean/empty/sparse receivers with clean fill values, stored functions, and discarded comma operands do not gain JSX findings. Identifier/custom/chained receivers and dynamic or concatenated method names remain unsupported by this JSX-specific inspection. No mutation tracking, type-aware resolution, runtime override detection, or range precision is introduced. In particular, filling a stored array is not modeled as an update to subsequent reads.

## Verification

Analyzer and built-CLI fixtures cover retained/overwritten receiver values, fill-value JSX, negative/empty ranges, empty/sparse arrays, missing arguments, dot/bracket/parenthesized calls, nested containers/spreads/calls, every boundary input form, scalar taint, multiple sources, and clean/unsupported controls. JSON findings must retain positive locations and bounded private-environment provenance. Run `npm test`, `npm run lint`, and `git diff --check`.
