# Report format

```markdown
## Run plan: <feature>

- **Plan:** `<path>`, <multi-agent | single-agent>
- **Implemented:** <done>/<total> tasks (<ids>)
- **Checks:** <commands and results, or "not verified by tests" with the reason>

### Review gate
- Architecture: <PASS | FAIL>, <critical>/<high> findings
- Requirements: <PASS | FAIL | REVIEW>, <verified>/<total>; open: <ids>

### Fix loop
- Rounds: <used>/<limit>
- Resolved: <findings>
- **Needs a human:** <remaining findings, or "nothing">

### Next
<one sentence; nothing was pushed>
```

Copy the verdicts from the agents. If an agent did not run or returned nothing, write that instead of a verdict.
