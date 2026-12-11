# Literal-array concat JSX values

- Goal: detect sensitive inline JSX preserved by literal-array `concat` calls at local client boundaries.
- Inspect receiver elements and all concatenated values, including static bracket access, parenthesized receivers/callees, and spread arguments.
- Restrict this extension to literal array receivers; do not assume custom objects or strings preserve JSX values.
- Add analyzer and built-CLI coverage with positive cases and clean/unsupported controls.
- Acceptance: full test suite (including build), lint, and whitespace checks pass.
- Specification: [Literal-array concat JSX boundary inspection](../specs/array-concat-jsx-taint.md).
