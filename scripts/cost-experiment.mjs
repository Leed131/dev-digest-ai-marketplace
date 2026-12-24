#!/usr/bin/env node
// Runs one fixed spec-and-plan scenario against several git refs of this repository and compares cost,
// latency and quality. It calls the model on your own Claude account.
//   node scripts/cost-experiment.mjs --runs 3 main feat/lean-agents
//   node scripts/cost-experiment.mjs --summary .cost-runs/<directory>
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { ROOT } from './lib/repo.mjs';

const SPEC = 'specs/search.md';
const PLAN = 'docs/plans/search.md';

const FIXTURE = {
  'AGENTS.md': `# Notes service
Small TypeScript library without dependencies. Tests: \`node --test\`.
- Storage is only accessed through \`src/store.ts\`.
`,
  'package.json': '{ "name": "notes", "type": "module", "scripts": { "test": "node --test" } }\n',
  'src/store.ts': `export type Note = { id: string; title: string; createdAt: string };
const notes: Note[] = [];
export const addNote = (note: Note) => { notes.push(note); return note; };
export const listNotes = (): Note[] => [...notes];
`,
};

const PROMPT = `Do these two steps, one after the other, and nothing else.
1. Use the sdd-engineering:spec-creator agent to write a spec to ${SPEC} for a function searchNotes(query)
that returns the notes whose title contains the query, ignoring case. An empty or whitespace-only query
returns an empty list. No body search, no ranking, no paging, no user interface, at most 1000 notes in memory.
Everything else: use your defaults and do not ask.
2. Use the sdd-engineering:implementation-planner agent to write a single-agent plan to ${PLAN} from that spec.
Use defaults and do not ask. Do not implement anything.`;

/** Deterministic acceptance checks. The critical ones decide whether a run counts as failed. */
export function checkRun(files) {
  const spec = files[SPEC] ?? '';
  const plan = files[PLAN] ?? '';
  const ids = (text) => new Set(text.match(/\bAC-\d+\b/g) ?? []);
  const specIds = ids(spec);
  const planIds = ids(plan);
  return [
    { name: 'spec written', critical: true, pass: spec.length > 0 },
    { name: 'plan written', critical: true, pass: plan.length > 0 },
    { name: 'spec has numbered criteria', critical: true, pass: specIds.size >= 2 },
    { name: 'spec covers the empty query', critical: true, pass: /empty|whitespace|blank/i.test(spec) },
    { name: 'plan covers every criterion', critical: true, pass: specIds.size > 0 && [...specIds].every((id) => planIds.has(id)) },
    { name: 'plan invents no criterion', critical: true, pass: [...planIds].every((id) => specIds.has(id)) },
    { name: 'spec contains no code', critical: false, pass: !/toLowerCase|\.filter\(/.test(spec) },
    { name: 'plan names a check to run', critical: false, pass: /node --test|npm (?:run )?test/.test(plan) },
    {
      name: 'nothing else was changed',
      critical: true,
      pass: Object.entries(files).every(([path, text]) => path === SPEC || path === PLAN || FIXTURE[path] === text),
    },
  ];
}

/** Reads the stream of `claude -p --output-format stream-json`. */
export function readStream(text) {
  const events = text.split('\n').flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
  const result = events.findLast((event) => event.type === 'result');
  const responses = new Set();
  const tools = new Set();
  for (const event of events) {
    if (event.type !== 'assistant') continue;
    responses.add(event.message.id);
    for (const block of event.message.content ?? []) if (block.type === 'tool_use') tools.add(block.id);
  }
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  for (const model of Object.values(result?.modelUsage ?? {})) {
    usage.input += model.inputTokens ?? 0;
    usage.output += model.outputTokens ?? 0;
    usage.cacheRead += model.cacheReadInputTokens ?? 0;
    usage.cacheWrite += model.cacheCreationInputTokens ?? 0;
  }
  return {
    ok: result?.subtype === 'success' && !result.is_error,
    costUsd: result?.total_cost_usd ?? null,
    seconds: result ? Math.round(result.duration_ms / 1000) : null,
    models: Object.keys(result?.modelUsage ?? {}),
    responses: responses.size,
    toolCalls: tools.size,
    ...usage,
  };
}

export function median(values) {
  const sorted = values.filter((value) => value !== null).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Cost of all runs of a variant divided by its passed runs, so a failed run makes the passed ones more expensive. */
export function costPerSuccess(runs) {
  const passed = runs.filter((run) => run.passed).length;
  if (!passed || runs.some((run) => run.costUsd === null)) return null;
  return runs.reduce((sum, run) => sum + run.costUsd, 0) / passed;
}

/** A difference counts only if the ranges of the two variants do not overlap. */
export function verdict(before, after) {
  if (Math.max(...after) < Math.min(...before)) return 'lower';
  if (Math.min(...after) > Math.max(...before)) return 'higher';
  return 'within noise';
}

function filesIn(dir, base = '') {
  return Object.assign(
    {},
    ...readdirSync(join(dir, base), { withFileTypes: true })
      .filter((entry) => entry.name !== '.git')
      .map((entry) => {
        const path = base ? `${base}/${entry.name}` : entry.name;
        return entry.isDirectory() ? filesIn(dir, path) : { [path]: readFileSync(join(dir, path), 'utf8') };
      }),
  );
}

function runClaude(cwd, plugins, budget) {
  const args = [
    '-p', PROMPT, '--output-format', 'stream-json', '--verbose', '--no-session-persistence',
    '--model', 'sonnet', '--plugin-dir', plugins, '--setting-sources', 'project', '--strict-mcp-config',
    '--permission-mode', 'acceptEdits', '--max-budget-usd', String(budget),
    '--allowedTools', 'Read', 'Glob', 'Grep', 'Write', 'Edit', 'Skill', 'Agent', 'Bash(date *)', 'Bash(mkdir *)', 'Bash(ls *)', 'Bash(git log *)', 'Bash(git status *)',
  ];
  return new Promise((resolve, reject) => {
    const child = spawn('claude', args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.on('error', reject);
    child.on('close', () => resolve(output));
  });
}

function summarize(outDir) {
  const runs = JSON.parse(readFileSync(join(outDir, 'runs.json'), 'utf8'));
  const refs = [...new Set(runs.map((run) => run.ref))];
  const of = (ref, key) => runs.filter((run) => run.ref === ref).map((run) => run[key]);
  const round = (value, digits) => (value === null ? 'n/a' : value.toFixed(digits));
  const rows = [
    ['Median cost, USD', 'costUsd', 3], ['Median latency, s', 'seconds', 0], ['Input tokens', 'input', 0],
    ['Output tokens', 'output', 0], ['Cache read tokens', 'cacheRead', 0], ['Cache write tokens', 'cacheWrite', 0],
    ['Model responses', 'responses', 0], ['Tool calls', 'toolCalls', 0],
  ].map(([label, key, digits]) => [label, ...refs.map((ref) => round(median(of(ref, key)), digits))]);
  const passed = (ref) => runs.filter((run) => run.ref === ref && run.passed).length;
  rows.unshift(['Commit', ...refs.map((ref) => runs.find((run) => run.ref === ref).sha.slice(0, 12))]);
  rows.push(['Runs passed', ...refs.map((ref) => `${passed(ref)}/${of(ref, 'ref').length}`)]);
  rows.push(['Cost per successful run, USD', ...refs.map((ref) => round(costPerSuccess(runs.filter((run) => run.ref === ref)), 3))]);
  const line = (cells) => `| ${cells.join(' | ')} |`;
  console.log([line(['', ...refs]), line(['---', ...refs.map(() => '---')]), ...rows.map(line)].join('\n'));
  console.log(`\nModels: ${[...new Set(runs.flatMap((run) => run.models))].join(', ')}`);
  for (const ref of refs.slice(1)) {
    for (const key of ['costUsd', 'seconds']) {
      console.log(`${key} of ${ref} against ${refs[0]}: ${verdict(of(refs[0], key), of(ref, key))}`);
    }
  }
  for (const run of runs) for (const name of run.failed) console.log(`failed: ${run.ref} run ${run.run}: ${name}`);
}

async function main() {
  const { values, positionals: refs } = parseArgs({
    allowPositionals: true,
    options: {
      runs: { type: 'string', default: '3' },
      budget: { type: 'string', default: '3' },
      summary: { type: 'string' },
    },
  });
  if (values.summary) return summarize(values.summary);
  if (!refs.length) throw new Error('name at least one git ref');

  const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
  const outDir = join(ROOT, '.cost-runs', new Date().toISOString().replaceAll(':', '-'));
  mkdirSync(outDir, { recursive: true });
  const variants = refs.map((ref) => {
    const sha = git('rev-parse', `${ref}^{commit}`);
    const dir = mkdtempSync(join(tmpdir(), 'plugins-'));
    execFileSync('tar', ['-x', '-C', dir], { input: execFileSync('git', ['archive', sha, 'plugins'], { cwd: ROOT, maxBuffer: 1 << 28 }) });
    return { ref, sha, dir };
  });

  const runs = [];
  // Alternate the variants, so that a slow hour hits all of them.
  for (let run = 1; run <= Number(values.runs); run += 1) {
    for (const { ref, sha, dir } of variants) {
      const project = mkdtempSync(join(tmpdir(), 'notes-'));
      for (const [path, text] of Object.entries(FIXTURE)) {
        mkdirSync(dirname(join(project, path)), { recursive: true });
        writeFileSync(join(project, path), text);
      }
      execFileSync('git', ['init', '-q'], { cwd: project });
      const stream = await runClaude(project, join(dir, 'plugins'), values.budget);
      const files = filesIn(project);
      const checks = checkRun(files);
      const metrics = readStream(stream);
      const failed = checks.filter((check) => !check.pass).map((check) => check.name);
      const passed = metrics.ok && !checks.some((check) => check.critical && !check.pass);
      runs.push({ ref, sha, run, passed, failed, ...metrics });
      const name = `${run}-${ref.replaceAll('/', '_')}`;
      writeFileSync(join(outDir, `${name}.jsonl`), stream);
      writeFileSync(join(outDir, `${name}.files.json`), JSON.stringify(files, null, 2));
      writeFileSync(join(outDir, 'runs.json'), JSON.stringify(runs, null, 2));
      console.log(`run ${run} ${ref}: ${passed ? 'pass' : 'FAIL'}, $${metrics.costUsd}, ${metrics.seconds} s`);
      rmSync(project, { recursive: true });
    }
  }
  for (const { dir } of variants) rmSync(dir, { recursive: true });
  console.log(`\nResults: ${outDir}\n`);
  summarize(outDir);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
