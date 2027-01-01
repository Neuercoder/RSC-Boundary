# Milestone: Promise.resolve JSX taint

## Objective

Extend boundary-local JSX inspection through explicit first arguments to
`Promise.resolve`, without treating promise resolution as sanitization or adding
general asynchronous dataflow.

## Deliverables

- [Specification](../specs/promise-resolve-jsx-taint.md) documenting supported
  syntax, conservative propagation, and non-goals.
- Bounded analyzer extension reusing existing Promise receiver recognition and
  JSX traversal, while retaining array-only input for combinators.
- Analyzer and built-CLI regressions with supported and unsupported fixture
  cases, boundary identity, deduplication, and source provenance assertions.
- README coverage update.

## Validation

Before implementation, the focused analyzer regression found no expected
boundary findings and the built CLI exited cleanly. After implementation, both
regressions pass, as do `npm test`, `npm run lint`, and `git diff --check`.
