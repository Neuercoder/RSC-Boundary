# Literal-array with JSX boundary inspection

## Goal

Detect sensitive inline JSX carried by literal-array `with(index, value)` copies at local client-component boundaries.

## Supported behavior

- Recognize dot and static-string bracket calls, including parenthesized callees and receivers, only when the receiver unwraps to an array literal.
- Conservatively inspect every receiver element and the second positional argument using existing JSX boundary inspection. Do not evaluate indices, array length, replacement selection, or runtime exceptions. Replaced elements, missing replacement arguments, and out-of-bounds calls can therefore still produce receiver findings; out-of-bounds calls can produce replacement findings too.
- Inspect the replacement only when both first and second arguments exist and neither is spread syntax. Spread arguments in those slots make the replacement's position unknown; receiver inspection still applies. Later arguments, including spreads, do not change the second positional argument.
- Support nested containers, spreads within values, supported collection calls, props, spread props, children, and nested JSX attributes.
- Do not invoke function-valued elements or replacements. Do not inspect the index or extra arguments as returned JSX values. Existing scalar taint propagation remains unchanged, including its treatment of call arguments.
- Preserve one finding per boundary input, existing source locations, depth limit 24, and three-source cap.

## Controls and limits

Clean/empty/sparse receivers with clean replacements, stored functions, and discarded comma operands do not gain JSX findings. Identifier/custom/chained receivers and dynamic or concatenated method names remain unsupported by this JSX-specific inspection. No mutation tracking, type-aware resolution, runtime override detection, or index precision is introduced.

## Verification

Analyzer and built-CLI fixtures cover retained/replaced receiver values, replacement JSX, negative/out-of-bounds indices, missing arguments, dot/bracket/parenthesized calls, nested containers/spreads/calls, every boundary input form, scalar taint, multiple sources, and clean/unsupported controls. JSON findings must retain positive locations and bounded private-environment provenance. Run `npm test`, `npm run lint`, and `git diff --check`.
