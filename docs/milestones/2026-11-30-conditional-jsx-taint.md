# Milestone 2026-11-30 — Conditional JSX Boundary Inspection

## Scope

Extend explicit nested JSX inspection through ternary and short-circuit
expressions at local client-component boundaries.

- Specification: [conditional-jsx-taint.md](../specs/conditional-jsx-taint.md)
- Regression fixture: `test/fixtures/conditional-jsx-taint/`
- Covers both ternary branches, `&&`, `||`, `??`, nested combinations,
  sensitive conditions/operands, and rendered children.
- Public markup, discarded comma values, void results, and JSX used only as
  a truthiness guard stay clean.
- Reuses existing findings and provenance; general taint, export, and external
  sink analysis are unchanged. No dependencies or configuration fields added.

## Verification

- Before the fix, analyzer and built-CLI regressions both failed: the fixture
  produced only two findings instead of ten.
- `npm test`: passed (69/69, including build and test compilation).
- `npm run lint` and `git diff --check`: passed.
- Built CLI regression: exactly ten client-boundary findings and exit code 1,
  with no public/discarded/void control, export, or external-sink findings.
