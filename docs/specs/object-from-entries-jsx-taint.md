# Literal Object.fromEntries JSX boundary inspection

## Goal

Detect sensitive JSX carried by values in inline literal entry lists passed to
`Object.fromEntries` at local client-component boundaries.

## Behavior

- Recognize dot and quoted-string bracket methods on the syntactic `Object`
  receiver, including parenthesized receivers, callees, lists and tuples.
- Inspect only the first non-spread positional argument when it is a literal
  array. For each inline literal tuple, inspect only its second element.
- Reuse boundary-local inspection for nested containers, supported collection
  calls, JSX attributes, named/spread props and children.
- Ignore JSX in keys, extra tuple elements and extra call arguments. Do not
  expand spread call/list/tuple elements, stored entries or dynamic methods.
  Require an explicit, non-spread key and value; ignore holes and short tuples.
- Do not invoke function-valued entries or inspect discarded/public JSX.
- Preserve general scalar analysis, rule IDs, finding locations, deduplication,
  traversal order, the depth limit of 24 and the three-source provenance cap.

## Limits

Syntax-based and boundary-local, not execution or precise object construction.
No duplicate-key overwrite modeling, runtime validation, key coercion,
identifier/custom/chained inputs, builtin shadowing/overrides, mutation tracking
or interprocedural/type-aware dataflow. Values are conservatively inspected even
when a later duplicate key could overwrite them.

## Acceptance

Analyzer and built-CLI regressions cover supported call forms, nested values,
attributes, boundary props/spreads/children, provenance and deduplication, plus
clean, ignored and unsupported inputs. Run `npm test`, `npm run lint` and
`git diff --check`.
