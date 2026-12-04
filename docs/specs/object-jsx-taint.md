# Inline Object JSX Boundary Inspection

## Behavior
When an inline object literal reaches a local client-component boundary, inspect
property initializer values and object spread expressions for sensitive explicit
JSX. Recurse through nested objects, arrays, and existing wrapper,
conditional/logical result handling. This applies to named props, spread props,
and objects nested in JSX attributes or rendered children.

Reuse the existing boundary-local JSX inspection; do not change general
expression taint. Preserve existing scalar object taint, including computed
keys, shorthand reads, and tainted method/getter returns. Keep the existing
recursion limit of 24, source cap of three, provenance, finding locations, and
one finding per boundary input.

## Clean controls and limits
Public and empty objects stay clean. Do not inspect JSX in discarded comma
operands, void operands, or objects used only as logical guards or ternary
conditions. Do inspect retained object property values using those expressions.

Stored JSX/object aliases, helper/callback-returned JSX, and JSX in computed
property keys are outside this milestone. Object methods/accessors retain their
existing scalar return analysis; this change does not execute callbacks or add
cross-module dataflow. As with existing object taint, overwritten properties
are conservatively inspected rather than resolved by last-write-wins semantics.

## Acceptance
The fixture covers nested object/array containers, spreads, assertions,
conditional and logical results, nested attributes, duplicate sensitive slots,
and existing scalar/key/shorthand/method behavior. It reports one finding for
each leaking named prop, one for a spread prop, and one for a rendered child.
Public, empty, discarded, guard-only, and callback-only controls stay clean.
Analyzer and built-CLI tests assert findings, provenance, locations, and CLI
exit code 1. Existing tests and lint must continue to pass without new rules,
configuration, or dependencies.
