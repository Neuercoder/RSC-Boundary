# Literal-array find / findLast JSX boundary inspection

## Goal

Detect sensitive inline JSX carried by literal-array `find()` and `findLast()` results at local client-component boundaries, extending the existing `at()` inspection.

## Supported behavior

- Recognize dot and static-string bracket calls (`[...].find(...)`, `[...]["findLast"](...)`), including parenthesized callees and receivers, only when the receiver unwraps to an array literal.
- Conservatively inspect every receiver element using existing JSX boundary inspection. Do not evaluate predicates, direction, or whether a match exists. Even a false or missing predicate can therefore produce a finding.
- Inspect nested arrays/objects, spreads, and supported collection calls inside receiver elements, and these results nested inside supported containers/calls.
- Apply to client props, spread props, children, and nested JSX attributes, preserving existing scalar taint and provenance.
- Do not execute function-valued elements. Do not treat predicate return values, `thisArg`, or extra arguments as returned elements.
- Retain one finding per boundary input, existing locations, depth limit 24, and three-source cap.

## Controls and limits

Clean, empty, and sparse receivers, function-valued elements, and discarded comma operands must not gain JSX findings. Identifier/custom/chained receivers and dynamic or concatenated method names remain unsupported by this JSX-specific inspection. `findIndex()` and `findLastIndex()` return indices, so they must not gain receiver JSX inspection.

Selection precision, callback side effects, mutation tracking, runtime overrides, and cross-module/type-aware collection analysis are out of scope. There are no dependency, configuration, or rule-ID changes.

## Verification

Analyzer and built-CLI fixtures cover both methods, dot/bracket/parenthesized calls, conservative selection, later elements, nested containers/spreads/calls, all boundary input forms, scalar taint, multiple sources, and every control above. The CLI exits 1 with JSON findings containing locations and bounded private-environment provenance. Run the complete test suite (including build), lint, and whitespace checks.
