# Troubleshooting

| Message or symptom | Usual cause | What to do |
|---|---|---|
| `Type instantiation is excessively deep` (TS2589) | Recursive conditional type, or a large union crossed with another | Limit the depth, split the type, or annotate the result with a named interface |
| `The inferred type of … cannot be named` (TS2742) | An export depends on a type that callers cannot import | Export that type, or annotate the export explicitly |
| `Cannot find module` for an installed package | `moduleResolution` does not match the package's `exports` | Compare with `npx tsc --traceResolution`, then fix the setting; avoid a hand-written `paths` entry |
| Relative import fails at run time in Node.js | ESM needs the file extension | Import `./file.js`, or let the bundler own resolution |
| `possibly undefined` after enabling `noUncheckedIndexedAccess` | The access really can miss | Check the value; do not add `!` |
| Two copies of the same type do not match | Two versions of a package are installed | `npm ls <package>`, then deduplicate |
| An assignment error that spans a page | Two large object types differ in one field | Assign the fields one by one, or compare with `satisfies` |

## Slow type checking

1. Measure: `npx tsc --noEmit --extendedDiagnostics`.
2. If `Check time` dominates, record a trace with `--generateTrace <dir>` and look for one expensive type.
3. Common fixes: `interface … extends` instead of `&` for large objects, explicit return types on exported
   functions, fewer barrel files, project references for a large repository.
4. `skipLibCheck` hides the cost of declaration files. It does not fix your own types.

## Moving JavaScript to TypeScript

Enable `allowJs` and `checkJs`, rename leaf modules first, type the boundaries, then turn on `strict`.
Keep each step compiling.

## Sources

[TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html) ·
[Performance wiki](https://github.com/microsoft/TypeScript/wiki/Performance) ·
[TSConfig reference](https://www.typescriptlang.org/tsconfig/)
