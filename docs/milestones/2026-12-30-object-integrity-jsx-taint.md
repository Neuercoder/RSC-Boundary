# Milestone: literal Object integrity wrapper JSX taint

Extend boundary-local JSX inspection to literal objects and arrays passed through
`Object.freeze`, `Object.seal`, and `Object.preventExtensions`. Mutation
restrictions must not hide sensitive values crossing a client boundary.

Deliverables:

- A narrowly scoped analyzer extension reusing existing container traversal.
- Analyzer and built-CLI regressions for supported and intentionally ignored forms.
- Specification: `../specs/object-integrity-jsx-taint.md`.

Verification: new analyzer and built-CLI regressions failed before implementation
(no boundary findings) and pass after it. `npm test`, `npm run lint`, and
`git diff --check` pass.
