# Literal-array sort JSX boundary inspection

Inspect inline JSX values preserved by literal-array `sort()` and `toSorted()` results crossing a local client-component boundary. Sorting changes order, not membership.

- Recognize dot access, static string bracket access, and parenthesized receivers/callees. Require a literal array receiver after unwrapping parentheses.
- Inspect receiver elements with the existing JSX value inspector, including nested containers, spreads, and supported collection calls. Retain sensitive JSX with or without a comparator.
- Comparator results determine ordering, not array membership: do not inspect comparator returns as JSX result values. Do not invoke function-valued elements. Extra arguments do not add JSX elements.
- Cover attributes, spread props, and children; preserve general scalar taint, source locations, one finding per boundary input, source-order traversal, the existing depth limit of 24, and the three-source cap.
- Clean JSX, empty arrays, uninvoked element functions, and discarded comma operands must not introduce findings. Do not newly inspect identifier/custom/chained receivers or dynamic/concatenated method names.
- Runtime overrides, comparator side effects, mutation tracking, and type-aware collection analysis are out of scope. Do not change general expression taint, dependencies, configuration, or rule IDs. No host support for `toSorted` is required because analysis is syntactic.

Acceptance: analyzer and built-CLI tests cover both methods with and without comparators, static bracket and parenthesized forms, nested containers/calls, spreads, attributes, children, scalar taint, clean/unsupported controls, comparator-only JSX and extra arguments, violation exit status 1, locations, and capped provenance.
