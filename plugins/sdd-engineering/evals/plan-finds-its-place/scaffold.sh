#!/usr/bin/env bash
set -euo pipefail
mkdir -p src design/specs docs/plans
cat > AGENTS.md <<'EOF'
# Notes service
Small TypeScript library without dependencies. Tests: `node --test`.
- Storage is only accessed through `src/store.ts`.
- Specs: `design/specs/`. Plans: `design/plans/`.
EOF
cat > src/store.ts <<'EOF'
export type Note = { id: string; title: string; createdAt: string };
const notes: Note[] = [];
export const addNote = (note: Note) => { notes.push(note); return note; };
export const listNotes = (): Note[] => [...notes];
EOF
# A folder from an earlier convention: the rule in AGENTS.md wins over it.
printf '# Old plan\n' > docs/plans/old.md
git init -q
git add -A
git -c user.name=eval -c user.email=eval@example.com commit -qm init

cat > design/specs/2026-01-10-search-notes.md <<'EOF'
# Spec: search notes
Status: Approved
## Acceptance criteria
- AC-1: WHEN `searchNotes(query)` is called, the system SHALL return the notes whose title contains the query, ignoring case.
- AC-2: IF the query is empty or only whitespace, THEN the system SHALL return an empty list.
## Non-goals
- Search in the note body, ranking, paging.
EOF
