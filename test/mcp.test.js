import test from 'node:test';
import assert from 'node:assert/strict';
import { connect } from '../src/browser.js';
import { TOOL_NAMES } from '../src/mcp.js';

test('the server advertises exactly the five tools', async () => {
  const sb = await connect();
  const tools = (await sb.tools()).map((t) => t.name).sort();
  assert.deepEqual(tools, [...TOOL_NAMES].sort());
});

test('a client can read the brief and the delta over MCP', async () => {
  const sb = await connect();
  const brief = await sb.call('get_shift_brief', { board: 'clinic-ops' });
  assert.equal(brief.data.board.id, 'clinic-ops');
  assert.ok(brief.data.counts.needs_action + brief.data.counts.waiting_on + brief.data.counts.at_risk + brief.data.counts.changed > 0);
  const delta = await sb.call('get_delta_since_last_handover', { board: 'release-4-2' });
  assert.ok('new' in delta.data && 'moved' in delta.data);
});

test('a handover note writes and shows up in the next delta', async () => {
  const sb = await connect();
  const before = await sb.call('get_delta_since_last_handover', { board: 'clinic-ops' });
  await sb.call('add_handover_note', { board: 'clinic-ops', issue_key: 'CLIN-102', note: 'Evening shift takes this one.', author: 'Test' });
  const after = await sb.call('get_delta_since_last_handover', { board: 'clinic-ops' });
  assert.equal(after.data.counts.commented, before.data.counts.commented + 1);
  assert.ok(after.data.commented.some((c) => c.body === 'Evening shift takes this one.'));
});

test('an unknown board comes back as an error result, not a crash', async () => {
  const sb = await connect();
  const res = await sb.call('get_shift_brief', { board: 'nope' });
  assert.equal(res.isError, true);
  assert.match(String(res.data), /Unknown board/);
});

test('search finds an issue by its key', async () => {
  const sb = await connect();
  const res = await sb.call('search_issues', { board: 'clinic-ops', query: 'CLIN-104' });
  assert.equal(res.data.count, 1);
});
