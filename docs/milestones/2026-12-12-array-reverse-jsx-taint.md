# Literal-array reverse JSX values

- Goal: detect sensitive inline JSX preserved by literal-array `reverse` and `toReversed` at local client boundaries.
- Inspect receiver elements, including static bracket access, parenthesized receivers/callees, spreads, and nested values.
- Restrict inspection to literal receivers and do not inspect ignored call arguments or invoke function-valued elements.
- Add analyzer and built-CLI coverage with positive cases and clean/unsupported controls.
- Acceptance: full test suite (including build), lint, and whitespace checks pass.
- Specification: [Literal-array reverse JSX boundary inspection](../specs/array-reverse-jsx-taint.md).
