# Literal Object integrity wrapper JSX taint

## Goal

Detect sensitive JSX carried through `Object.freeze`, `Object.seal`, and
`Object.preventExtensions` into local client-component props, spreads, or children.
These APIs restrict mutation; they do not sanitize the container's values.

## Scope and behavior

- Recognize syntactic `Object` with static dot or quoted-string bracket access,
  including parenthesized receivers, callees, and first arguments.
- Inspect only an explicit, non-spread first argument that unwraps to a literal
  object or array. Ignore additional arguments, stored identifiers, dynamic
  method names, custom receivers, and other input forms.
- Reuse boundary-local inspection for nested containers, supported collection
  calls, literal property spreads, JSX children, and JSX attributes.
- Do not invoke function-valued properties or methods.
- Preserve scalar analysis, existing rule IDs, boundary finding locations,
  traversal order, deduplication, depth limit 24, and three-source provenance cap.

This is conservative syntax-based inspection. It does not model runtime builtin
replacement, shadowed `Object`, object identity, property descriptors, getters,
mutation, runtime exceptions, exact selection, or cross-module type-aware flow.

## Acceptance

Analyzer and built-CLI regressions cover each API, objects and arrays, supported
access/wrapper forms, nesting, boundary contexts, clean values, and ignored input
forms. Findings retain sensitive-source provenance and one report per boundary.
Run `npm test`, `npm run lint`, and `git diff --check` before publication.
