# research-tools

One read-only agent, `research-tools:researcher`. It answers a question about your repository or about the
web, and gives a source for every claim. The reading happens in its own context, so only the answer reaches
your conversation.

## Install

```bash
claude plugin install research-tools@dev-digest-ai-marketplace --scope project
```

`sdd-engineering` installs it for you.

## Use

Ask Claude to delegate:

> Use the researcher to find where sessions are invalidated and who calls that code.

> Have the researcher check what the official Vite documentation says about the `base` option.

| You ask about | It uses | A source is |
|---|---|---|
| The repository | `Read`, `Glob`, `Grep` | `path:line` |
| The web | `WebSearch`, `WebFetch` | A URL it has opened |

The answer has a short summary, a confidence level, numbered findings, and a list of conflicts and gaps. If the
question is too open, you get at most four questions back, each with a default.

## Limits

- It has no shell, so it cannot run code or read the git history.
- It does not plan or recommend unless you ask for that.
- Web research sends your search terms to a search provider. Keep confidential names out of the question.

[Changelog](CHANGELOG.md) · [Compatibility](COMPATIBILITY.md)
