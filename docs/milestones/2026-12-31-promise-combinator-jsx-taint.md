# Milestone: literal Promise combinator JSX taint

## Objective

Extend boundary-local JSX inspection through inline array inputs to `Promise.all`,
`Promise.allSettled`, `Promise.race`, and `Promise.any`, without treating these
wrappers as sanitization or adding general asynchronous dataflow.

## Deliverables

- [Specification](../specs/promise-combinator-jsx-taint.md) defining supported syntax,
  conservative value propagation, and explicit non-goals.
- Bounded analyzer implementation reusing existing literal-container traversal.
- Fixture coverage for supported and unsupported calls, analyzer assertions for
  finding identity/provenance, and a built-CLI regression.
- README documentation of the new inspection scope and limits.

## Validation

Both focused regressions failed before implementation: the analyzer found zero
of the expected boundary findings, and the CLI exited cleanly. After implementation,
`npm test`, `npm run lint`, and `git diff --check` pass. Independent review
reported no actionable findings.
