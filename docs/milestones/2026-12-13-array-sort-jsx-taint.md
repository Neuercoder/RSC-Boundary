# Literal-array sort JSX values

- Goal: detect sensitive inline JSX preserved by literal-array `sort` and `toSorted` at local client boundaries.
- Inspect literal receiver elements through dot/static bracket access and parenthesized forms, including nested values, spreads, and supported collection calls.
- Do not treat comparator return values as array elements or invoke function-valued elements.
- Add analyzer and built-CLI regressions with positive and clean/unsupported controls.
- Acceptance: full test suite (including build), lint, and whitespace checks pass.
- Specification: [Literal-array sort JSX boundary inspection](../specs/array-sort-jsx-taint.md).
