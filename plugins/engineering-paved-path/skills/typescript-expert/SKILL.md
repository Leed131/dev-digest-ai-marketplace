---
name: typescript-expert
description: TypeScript rules for modeling data, narrowing, generics, module settings, strict compiler options and hard compiler errors. Use when writing or reviewing non-trivial types, configuring tsconfig, migrating JavaScript, or fixing a type error whose cause is unclear.
---

# TypeScript

Read `tsconfig.json` and the installed `typescript` version before you suggest a setting or a syntax.
Follow the repository's own conventions where they exist.

## Model data so that wrong states do not compile

- Use a discriminated union instead of several optional fields that depend on each other.

  ```ts
  type Load<T> = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: T };
  ```

- End a `switch` over a union with an exhaustiveness check: `value satisfies never`.
- Derive types from one source: `typeof`, `keyof`, `z.infer`, `Pick`. Do not write the same shape twice.
- Use `satisfies` to check a constant without widening it, and `as const` for literal tables.
- Brand ids that must not be mixed: `type UserId = string & { readonly __brand: 'UserId' }`.

## Stay honest at the edges

- Data from outside (HTTP, JSON, env, storage) is `unknown` until a parser has checked it.
- `any` switches checking off for everything it touches. Use `unknown` and narrow.
- `as` and `!` are claims without proof. Prefer a type guard; if you must assert, say why in a comment.
- `@ts-expect-error` with a reason, never `@ts-ignore`: the first one tells you when it is obsolete.

## Generics

- Add a type parameter only if it links two places. If it appears once, it is not needed.
- Constrain it (`<T extends { id: string }>`) and let inference do the rest at the call site.
- Prefer two overloads or a union over a conditional type that nobody can read in six months.

## Compiler settings worth having

`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`,
`verbatimModuleSyntax`. Enable them one at a time in an existing project.

Pick `module` and `moduleResolution` by who runs the output: `NodeNext` for code that Node.js loads,
`ESNext` with `Bundler` for code that a bundler loads.

## Hard errors

Read [references/troubleshooting.md](references/troubleshooting.md) for "excessively deep", "cannot be
named", module resolution failures and slow type checking.

## Review checklist

- [ ] No new `any`, `as`, `!` or `@ts-ignore` without a reason
- [ ] Union handling is exhaustive
- [ ] Exported functions have explicit return types
- [ ] Type-only imports use `import type`
- [ ] The repository's own type check passes
