# Report format

```markdown
## Workflow retro: <label>

**Run:** <what ran>, <n> agents (<nested> nested), data: <in context | deep>

| Agent | In | Out | Cache read | Hit | Tools | Time | Cost |
|---|---|---|---|---|---|---|---|

**Total:** <tokens>, cache hit <..>%, wall-clock <..>, parallelism <..>x, cost <.. | n/a>
**Order:** A → (B, C) → D. **Longest:** <agent>

### Went well
### Cost time or money
### Recommendations
1. <target>: <change>. <expected effect>
```

# Ledger row

```markdown
| Date | Label | Agents | In → out | Cache hit | Wall-clock | Parallelism | Cost | Top recommendation |
|---|---|---|---|---|---|---|---|---|
```

Create the file with this header if it does not exist. One row per retro; never change older rows.
