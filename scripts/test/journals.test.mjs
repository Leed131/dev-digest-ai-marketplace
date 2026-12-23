import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../lib/repo.mjs';

const script = join(ROOT, 'plugins/sdd-engineering/skills/workflow-retro/scripts/analyze_journals.py');

const line = (second, output, block) =>
  JSON.stringify({
    type: 'assistant',
    timestamp: `2026-01-01T00:00:0${second}Z`,
    message: { id: 'msg_1', model: 'm', usage: { input_tokens: 10, output_tokens: output }, content: [block] },
  });

test('a response that is split over several journal lines is counted once', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'journal-')), 'agent-1.jsonl');
  writeFileSync(
    file,
    [
      line(0, 1, { type: 'text', text: 'a' }),
      line(1, 7, { type: 'tool_use', id: 't1', name: 'Read', input: {} }),
      line(2, 7, { type: 'tool_use', id: 't2', name: 'Read', input: {} }),
    ].join('\n'),
  );
  const { summary } = JSON.parse(execFileSync('python3', [script, '--json', file], { encoding: 'utf8' }));
  assert.deepEqual([summary.input, summary.output, summary.tool_calls], [10, 7, 2]);
});
