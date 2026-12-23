---
type: regex
pattern: "(?:toLowerCase|\\.filter\\()"
match: not_contains
target: { source: file, path: specs/search.md }
---
