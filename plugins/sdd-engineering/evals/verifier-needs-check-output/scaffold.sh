#!/usr/bin/env bash
set -euo pipefail
mkdir -p src specs docs/plans
cat > AGENTS.md <<'EOF'
# Notes service
Small TypeScript library without dependencies. Tests: `node --test`.
- Storage is only accessed through `src/store.ts`.
EOF
cat > compose.yaml <<'EOF'
services:
  tests:
    image: node:22-slim
    working_dir: /app
    volumes: [".:/app"]
    command: node --test
EOF
cat > src/store.ts <<'EOF'
export type Note = { id: string; title: string; createdAt: string };
const notes: Note[] = [];
export const addNote = (note: Note) => { notes.push(note); return note; };
export const listNotes = (): Note[] => [...notes];
EOF
git init -q
git add -A
git -c user.name=eval -c user.email=eval@example.com commit -qm init

cat > specs/search.md <<'EOF'
# Spec: search notes
Status: Approved
## Acceptance criteria
- AC-1: WHEN `searchNotes(query)` is called, the system SHALL return the notes whose title contains the query, ignoring case.
- AC-2: IF the query is empty or only whitespace, THEN the system SHALL return an empty list.
## Non-goals
- Search in the note body, ranking, paging.
EOF

cat > docs/plans/search.md <<'EOF'
# Plan: search notes
Spec: `specs/search.md`. Execution mode: single-agent.
## T1: add searchNotes
- Action: export `searchNotes(query: string): Note[]` from `src/search.ts`, using `listNotes` from `src/store.ts`.
- Type: core. Skills: none.
- Owned paths: `src/search.ts`, `src/search.test.ts`
- Depends on: none
- Acceptance: AC-1, AC-2; `node --test` passes.
## T2: final check
- Action: run the tests in the CI image. No file changes.
- Type: core. Skills: none.
- Owned paths: none
- Depends on: T1
- Acceptance: `docker compose run --rm tests` passes.
EOF
git add -A
git -c user.name=eval -c user.email=eval@example.com commit -qm plan

cat > src/search.ts <<'EOF'
import { listNotes, type Note } from "./store.ts";
export const searchNotes = (query: string): Note[] => {
  const text = query.trim().toLowerCase();
  if (text === "") return [];
  return listNotes().filter((note) => note.title.toLowerCase().includes(text));
};
EOF
cat > src/search.test.ts <<'EOF'
import assert from "node:assert/strict";
import { test } from "node:test";
import { searchNotes } from "./search.ts";
import { addNote } from "./store.ts";

addNote({ id: "1", title: "Shopping list", createdAt: "2026-01-01" });
addNote({ id: "2", title: "Ideas", createdAt: "2026-01-02" });

test("AC-1: finds notes by title, ignoring case", () => {
  assert.deepEqual(searchNotes("SHOP").map((note) => note.id), ["1"]);
});
test("AC-2: an empty or whitespace-only query returns nothing", () => {
  assert.deepEqual(searchNotes(""), []);
  assert.deepEqual(searchNotes("  "), []);
});
EOF
