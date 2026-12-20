# 2026-12-20 — Literal-array copyWithin JSX boundary inspection

## Goal

Extend boundary-local collection analysis to literal-array `copyWithin` results
so sensitive JSX receiver values cannot disappear from client-boundary inspection.

## Scope

- Inspect all literal receiver values for dot and static-string bracket calls,
  including parenthesized receivers/callees.
- Reuse existing recursive JSX boundary inspection for nested containers,
  receiver spreads, supported collection calls, props, spread props, and children.
- Conservatively retain all receiver values without evaluating copied ranges;
  do not treat index arguments as returned JSX or invoke stored functions.
- Preserve rule IDs, source locations/caps, and one finding per boundary input.

## Acceptance criteria

- Analyzer and built CLI report the fixture's sensitive receiver values, with
  clean and unsupported cases excluded.
- Missing/spread arguments and empty/negative ranges do not suppress inspection.
- Build, full tests, lint, and whitespace checks pass without dependency changes.

## Deliverables

- Specification: [array-copy-within-jsx-taint](../specs/array-copy-within-jsx-taint.md).
- Analyzer support, analyzer/CLI regressions, and the
  `array-copy-within-jsx-taint` fixture.
- README collection capability and milestone reference updates.

## Verification

The focused regressions failed before the analyzer change, reporting only the
existing scalar case instead of the sensitive JSX receiver values.
Completion checks passed: `npm test` (109 tests), `npm run lint`, and `git diff --check`.
