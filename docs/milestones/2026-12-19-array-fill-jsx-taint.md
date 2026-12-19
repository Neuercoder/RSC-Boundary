# Literal-array `.fill()` JSX inspection milestone

- **Date:** 2026-12-19
- **Objective:** Extend literal-array JSX boundary inspection to `fill()` results, checking receiver elements and the fill value.
- **Supported syntax:** Dot or static-string bracket access, including parenthesized callees and receivers, when the receiver unwraps to an array literal.
- **Inspection semantics:** Conservatively inspect every receiver element and the first positional argument. Do not evaluate length, overwrite ranges, or runtime behavior. Inspect the fill value only if it exists and is not spread syntax. Receiver inspection still applies with a leading spread; later spreads do not affect the first positional argument.
- **Coverage:** Nested values, spreads, supported collection calls, props and spread props, children, nested JSX attributes, scalar taint, and provenance. Stored functions are not invoked; range and extra arguments are not inspected as returned JSX.
- **Constraints:** Preserve rule IDs, locations, one finding per boundary input, depth limit 24, and three-source cap. No mutation tracking, dependency changes, or configuration changes.
- **Controls:** Clean, empty, and sparse receivers with clean values; function-valued elements/fill values; unsupported syntax.
- **Acceptance:** Full test suite including build, lint, and whitespace checks pass.
- **Docs:** `docs/specs/array-fill-jsx-taint.md`; README updated.
- **Regression fixture:** `array-fill-jsx-taint`; analyzer and built-CLI tests reference it.
