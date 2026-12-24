import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkRun, costPerSuccess, median, readStream, verdict } from '../cost-experiment.mjs';

const failed = (files) => checkRun(files).filter((check) => !check.pass).map((check) => check.name);

test('a complete run passes and gaps are named', () => {
  const spec = 'AC-1: search. AC-2: empty query.';
  assert.deepEqual(failed({ 'specs/search.md': spec, 'docs/plans/search.md': 'AC-1, AC-2, node --test' }), []);
  assert.deepEqual(failed({ 'specs/search.md': spec, 'docs/plans/search.md': 'AC-1, AC-9, npm test', 'src/x.ts': '' }), [
    'plan covers every criterion',
    'plan invents no criterion',
    'nothing else was changed',
  ]);
});

test('usage comes from the result, and repeated messages are counted once', () => {
  const message = { type: 'assistant', message: { id: 'm1', content: [{ type: 'tool_use', id: 't1' }] } };
  const result = {
    type: 'result', subtype: 'success', is_error: false, total_cost_usd: 0.5, duration_ms: 61000,
    modelUsage: { a: { inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4 } },
  };
  const run = readStream([message, message, result].map((event) => JSON.stringify(event)).join('\n'));
  assert.deepEqual([run.ok, run.responses, run.toolCalls, run.seconds, run.cacheWrite], [true, 1, 1, 61, 4]);
});

test('overlapping ranges are noise', () => {
  assert.equal(verdict([3, 4, 5], [1, 2, 2.9]), 'lower');
  assert.equal(verdict([3, 4, 5], [1, 2, 3.1]), 'within noise');
  assert.equal(median([3, 1, 2]), 2);
});

test('a failed run counts in the cost per success', () => {
  const runs = [{ costUsd: 1, passed: true }, { costUsd: 2, passed: true }, { costUsd: 3, passed: false }];
  assert.equal(costPerSuccess(runs), 3);
  assert.equal(costPerSuccess([{ costUsd: 1, passed: false }]), null);
  assert.equal(costPerSuccess([{ costUsd: null, passed: true }]), null);
});
