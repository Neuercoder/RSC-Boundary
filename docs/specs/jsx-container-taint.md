# Nested JSX Boundary Inspection

## Goal

Detect sensitive values inside explicit JSX elements and fragments passed to a
local client component, either as a prop or as rendered children. Wrapping a
sensitive value in markup must not hide it from the client-boundary rule.

## Behavior

- At a client boundary, inspect JSX elements, self-closing elements, fragments,
  JSX expression containers, and parenthesized containers recursively.
- Inspect explicit attribute initializers, spread attributes, and children.
- Delegate ordinary expressions to the existing taint evaluator, retaining its
  provenance, clean-value semantics, and source configuration.
- Emit the existing `rsc/client-boundary-prop` finding at the enclosing client
  component. Props retain their prop name; nested children use the existing
  rendered-inside message. Multiple sensitive values in one JSX input yield
  one finding for that input, not one for each nested node.
- Keep recursion bounded to 24 levels, matching the existing evaluator's limit.

## Clean controls and scope

Public markup, literal attributes, comments, discarded comma operands, and
`void` results remain clean. Tag names and component implementations are not
interpreted as sources. This is boundary-local inspection, not a model of
component return values: stored JSX aliases, helper-returned JSX, JSX nested
inside arbitrary expression forms, and cross-module rendering are outside this
milestone. Existing export and external-sink behavior is unchanged.

No new rules, dependencies, or configuration fields are introduced.

## Verification

The fixture `test/fixtures/jsx-container-taint/` covers parenthesized element
props, fragments, nested markup, sensitive attributes, attribute spreads,
nested fragment children, self-closing children, and public/discarded controls.
The analyzer and built CLI must each report exactly seven client-boundary
findings, preserve environment-source provenance and locations, and produce no
export or external-sink findings. The built CLI must exit with code 1.
