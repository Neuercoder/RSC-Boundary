# Literal-array iterator JSX boundary inspection

## Goal

Detect sensitive JSX carried by literal-array `values()` and `entries()` results
at local client-component boundaries. Values iterators yield receiver elements;
entries iterators yield index/value pairs that still carry those elements.

## Behavior

- Recognize dot and quoted-string bracket calls on literal-array receivers,
  including parenthesized receivers and callees.
- Recursively inspect every receiver element using existing boundary-local JSX
  inspection: nested arrays/objects, spreads, supported collection calls, JSX
  attributes, named props, spread props, and children.
- Do not inspect call arguments as yielded values. These methods ignore them.
- Do not add receiver inspection for `keys()`, which yields only indices.
- Do not invoke function-valued elements. Clean, empty, and sparse-only arrays
  remain clean. Preserve scalar taint behavior independently of this extension.
- Preserve existing rule IDs, finding locations, source provenance,
  deduplication, traversal order, depth limit 24, and three-source cap.

## Limits

Syntax-based, boundary-local inspection only. No iterator consumption or mutation
simulation, exact runtime iteration order, runtime method overrides, identifier
receivers, custom receivers, chained calls, or dynamic/template-literal method
names. This does not introduce interprocedural or type-aware dataflow.

## Acceptance

Analyzer and built-CLI regressions cover both methods, supported call forms,
recursive containers, boundary forms, ignored arguments, clean and unsupported
forms, `keys()` exclusion, locations, deduplication, and bounded provenance.
