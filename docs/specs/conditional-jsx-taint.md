# Conditional JSX Boundary Inspection

## Goal

Detect sensitive values inside explicit JSX selected by ternary and short-circuit
expressions passed to local client components.

## Behavior

- At existing client-boundary inspection sites, recursively inspect both branches of
  a ternary and possible result operands of `&&`, `||`, and `??`.
  Conditions and `&&` left operands retain existing scalar taint evaluation;
  JSX used only as a truthiness guard is not rendered output.
- Reuse explicit JSX inspection for elements, fragments, attributes, spreads, and
  children, including nested combinations of conditional and JSX containers.
- Preserve existing sensitive-condition/operand detection, environment-source
  provenance, prop names, and rendered-inside messages.
- Report at most one existing `rsc/client-boundary-prop` finding per JSX input.
- Keep the existing depth limit of 24 and three-source cap.
- Conservatively inspect all branches, even with a literal condition; do not add
  constant folding or branch reachability analysis.
- Public branches and markup, discarded comma operands, and `void` results remain
  clean. Do not recursively search arbitrary expression subtrees.

## Scope

This extends the boundary-local behavior in [jsx-container-taint.md](jsx-container-taint.md).
Stored JSX aliases, helper-returned JSX, JSX inside other expression forms, and
cross-module rendering remain outside scope. General taint evaluation, exports,
external sinks, rules, configuration, and dependencies do not change.

## Acceptance

The `conditional-jsx-taint` fixture must produce exactly ten boundary findings:
eight named props and two rendered-child inputs. Findings preserve environment
provenance and valid locations. Its eight public/discarded/void controls remain
clean, and no export or external-sink findings are introduced. The built CLI
must emit the same finding count as JSON and exit with code 1.
