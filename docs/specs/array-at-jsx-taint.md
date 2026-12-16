# Literal-array at JSX boundary inspection

## Goal

Detect sensitive inline JSX carried by literal-array `at()` results across a local client-component boundary, extending the literal-array inspection supported for `slice()`.

## Behavior

- Recognize dot and static string bracket access, including parenthesized callees and receivers. Require a literal-array receiver after unwrapping parentheses.
- Inspect receiver values using existing JSX inspection, including nested arrays/objects, spreads, and supported collection calls.
- Conservatively inspect every receiver element without evaluating the index. Positive, negative, missing, and out-of-bounds indices receive the same treatment; this intentionally permits false positives for non-selected elements.
- Do not treat index/extra arguments as returned elements or invoke function-valued elements.
- Apply to client props, spread props, children, and nested JSX attributes while preserving scalar taint, locations, one finding per boundary input, depth limit 24, and the three-source cap.
- Do not newly inspect identifier/custom/chained receivers, dynamic/concatenated method names, discarded comma operands, or clean/empty/sparse arrays.

## Acceptance and limits

Analyzer and built-CLI regressions cover the supported access forms, index forms, nested values, spreads, existing scalar taint, clean and unsupported controls, provenance, locations, and CLI exit status 1. The complete test suite, build, lint, and whitespace checks must pass.

Exact index selection, mutation tracking, runtime method overrides, type-aware collections, and changes to general expression taint are out of scope. No dependency, configuration, or rule-ID changes.
