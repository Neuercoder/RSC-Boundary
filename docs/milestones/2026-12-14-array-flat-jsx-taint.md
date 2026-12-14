# Literal-array flat JSX values

- Goal: detect sensitive inline JSX carried by literal-array `flat()` at local client boundaries.
- Inspect literal receiver elements through dot/static bracket access and parenthesized forms, including nested containers, spreads, and supported collection calls.
- Retain nested JSX regardless of flattening depth; do not treat depth/extra arguments as result elements or invoke function-valued elements.
- Add analyzer and built-CLI regressions with positive and clean/unsupported controls.
- Acceptance: full test suite (including build), lint, and whitespace checks pass.
- Specification: [Literal-array flat JSX boundary inspection](../specs/array-flat-jsx-taint.md).
