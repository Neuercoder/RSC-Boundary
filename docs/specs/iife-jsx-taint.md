# Immediately Invoked Function JSX Boundary Inspection

## Goal

Detect sensitive explicit JSX returned by an inline, immediately invoked function
when its result is passed across a local client-component boundary. General
expression taint already inspects scalar function returns but does not inspect
JSX inputs inside those returns.

## Contract

At existing boundary inspection sites, inspect a call only when it has no
arguments and its callee, after unwrapping parentheses, is a synchronous,
non-generator arrow or function expression with no parameters.

- For a concise arrow, inspect its body as the returned boundary value.
- For a block body, inspect explicit return expressions, including returns inside
  branches, but skip nested functions. Unreturned JSX is not a returned value.
- Reuse boundary inspection for JSX attributes/children, inline objects and arrays,
  wrappers, conditional/logical results, and discarded comma operands.
- Apply to named props, spread props, rendered children, and nested JSX inputs.
- Preserve scalar call taint, original source provenance, existing finding
  locations, one finding per boundary input, the depth limit of 24, and the
  three-source cap. Do not change general expression taint or execute code.

## Scope limits

This is conservative syntactic inspection, not reachability or control-flow
analysis. Returns from branches that cannot execute may still be inspected.
Callbacks that are not invoked, nested function bodies, named helper calls,
parameter/argument binding, async functions, generator functions, and indirect
callees are not newly inspected. Existing scalar taint continues unchanged.

## Acceptance and verification

The `iife-jsx-taint` fixture covers concise arrows, block arrows, function
expressions, branch returns, nested containers, wrappers, nested attributes,
scalar compatibility, spread props, and rendered children. Analyzer and built-CLI
regressions require exactly one finding for each leaking boundary input, original
`process.env.PRIVATE_VALUE` provenance, valid locations, no unrelated rules, and
CLI exit status 1. Public returns, uninvoked callbacks, nested callbacks, discarded
JSX, unreturned JSX, generators, parameterized calls, and async JSX returns stay
clean in this fixture. Full tests, build, lint, and whitespace checks must pass.
