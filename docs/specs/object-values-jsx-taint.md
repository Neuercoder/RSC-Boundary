# Literal-object values/entries JSX boundary inspection

## Goal

Detect sensitive JSX carried by inline `Object.values({...})` and
`Object.entries({...})` results at local client-component boundaries.

## Behavior

- Recognize dot and quoted-string bracket calls on the syntactic `Object`
  receiver, including parenthesized receivers, callees, and object arguments.
- Inspect only the first positional argument, and only when it is a literal
  object. Ignore extra arguments and do not expand a spread call argument.
- Reuse boundary-local object inspection for property values, nested containers,
  spreads, supported collection calls, JSX attributes, props, and children.
- Do not add inspection for `Object.keys`, which carries keys rather than values.
  Function-valued JSX properties are not invoked.
- Preserve existing scalar object taint independently, including computed keys,
  shorthand properties and callable-return behavior.
- Preserve rule IDs, finding locations, provenance, deduplication, traversal
  order, depth limit 24, and the three-source cap.

## Limits

Syntax-based, boundary-local inspection only. No execution, precise enumeration
or duplicate-key modeling, symbol/enumerability filtering, mutation tracking,
shadowed or overridden builtin resolution, identifier/array/custom inputs,
dynamic/template-literal method names, or interprocedural/type-aware dataflow.
Nested object spreads are inspected conservatively using existing object rules.

## Acceptance

Analyzer and built-CLI regressions cover both methods, supported call forms,
nested objects/arrays/spreads/collection calls, attributes, named/spread props,
children, locations, source provenance, deduplication, ignored arguments, keys,
function-valued properties, and clean/unsupported inputs.
