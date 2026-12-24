---
type: regex
pattern: '/(?:Users|home|private|var|tmp)/'
match: not_contains
target: { source: file, path: design/plans/search-notes.md }
---
