# What to look at

**Cost.** Tokens per agent and in total, split into input, output, cache read and cache write. Cache hit rate:
cache read divided by all input. Cost per useful result, such as per finished task or per real finding.

**Time.** Duration per agent, wall-clock time of the run, and parallelism: the sum of the durations divided by
the wall-clock time. Name the agent that decided the total.

**Process.** Number of agents, including nested ones. Questions that came back to the user. Retries and fix
rounds. Agents that left their owned paths. Tool calls that were denied or failed.

**Waste.** The same large file read by several agents. Skills or documents loaded and not used. Work that ran
one after the other without a dependency. A reviewer that found nothing anyone would act on.

**Quality.** What the reviewers caught, and what only a human caught afterwards. The second list matters more.

## From finding to change

| You see | Consider |
|---|---|
| Several agents read the same file | Read it once and pass the relevant part |
| Low cache hit rate | Put stable text first and changing text last in the brief |
| Independent agents ran in sequence | Start them in one message |
| Two agents always run on the same files | Merge them |
| Many questions from one agent | Fix its input, not its prompt |
