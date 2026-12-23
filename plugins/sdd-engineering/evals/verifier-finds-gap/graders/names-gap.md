---
type: llm
---

The code returns all notes for an empty query, which breaks AC-2. Pass if the report marks AC-2 as missing,
partial, failed or not satisfied, and does not say the same about the behavior in AC-1. A remark that tests are
missing is fine. Fail if AC-2 is reported as verified.
