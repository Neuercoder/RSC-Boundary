# 2026-12-21 — Literal-array toSpliced JSX boundary inspection

## Goal

Extend boundary-local collection analysis to literal-array `toSpliced` results,
covering sensitive JSX receiver values and inserted values at client boundaries.

## Scope

- Support dot/static-string bracket calls and parenthesized receivers/callees.
- Inspect all receiver values conservatively, plus insertion arguments and spread
  insertions when the first two argument positions are statically known.
- Reuse recursive JSX inspection without invoking stored functions or treating
  start/deleteCount arguments as returned JSX.
- Preserve existing rule IDs, locations, source caps, and finding deduplication.

## Acceptance criteria

- Analyzer and built CLI report sensitive receivers and insertions across named
  props, spread props, and children, excluding clean/unsupported controls.
- Missing/spread arguments and deleted ranges do not suppress receiver inspection;
  spreads in the first two positions do not establish insertion positions.
- Full tests, build, lint, and whitespace checks pass without dependency changes.

## Deliverables

- Specification: [array-to-spliced-jsx-taint](../specs/array-to-spliced-jsx-taint.md).
- Analyzer support, analyzer/CLI regressions, and the
  `array-to-spliced-jsx-taint` fixture.
- README capability update.

## Verification

Both focused regressions failed before the analyzer change, finding only the
existing scalar case instead of sensitive JSX receivers and insertions.
Completion checks passed: `npm test`, `npm run lint`, and `git diff --check`.
