# Literal-array slice JSX values

- Goal: detect sensitive inline JSX carried by literal-array `slice()` at local client boundaries.
- Inspect literal receiver elements through dot/static bracket access and parenthesized forms, including nested containers, spreads, and supported collection calls.
- Conservatively inspect all receiver elements without evaluating start/end indices; do not treat arguments as result elements or invoke function-valued elements.
- Add analyzer and built-CLI regressions with positive and clean/unsupported controls.
- Acceptance: full test suite (including build), lint, and whitespace checks pass.
- Specification: [Literal-array slice JSX boundary inspection](../specs/array-slice-jsx-taint.md).
