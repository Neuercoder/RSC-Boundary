# Milestone 2026-11-29 — Nested JSX Boundary Inspection

## Scope

Inspect explicit JSX containers at local client-component boundaries.

- Specification: [jsx-container-taint.md](../specs/jsx-container-taint.md)
- Regression fixture: `test/fixtures/jsx-container-taint/`
- Covers element and fragment props, nested children, parentheses, attributes,
  and attribute spreads while retaining source provenance.
- Public markup, comments, discarded comma operands, and void results stay clean.
- Boundary-local inspection leaves component-return, export, and sink modeling
  unchanged. No dependency, rule, or configuration-field changes.

## Verification

- Before the fix, the new fixture's sensitive JSX inputs produced no findings;
  the analyzer and built-CLI regressions failed.
- `npm test`: passed (67/67, including build and test compilation).
- `npm run lint` and `git diff --check`: passed.
- Built CLI regression: seven client-boundary findings and exit code 1;
  no public-control, export, or external-sink findings.
