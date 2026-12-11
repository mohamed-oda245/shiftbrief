import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDelta } from '../src/core/delta.js';

const issue = (over = {}) => ({ key: 'K-1', summary: 's', status: 'To Do', statusCategory: 'todo', assignee: 'A', url: '#K-1', ageHours: 100, updatedHoursAgo: 20, statusChangedHoursAgo: 20, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [], ...over });

test('new, moved, closed, reassigned and commented are split by the handover window', () => {
  const board = { id: 'b', name: 'B', lastHandoverHoursAgo: 8, issues: [
    issue({ key: 'N-1', ageHours: 3 }),
    issue({ key: 'M-1', statusChangedHoursAgo: 2 }),
    issue({ key: 'C-1', statusCategory: 'done', closedHoursAgo: 4 }),
    issue({ key: 'R-1', assigneeChangedHoursAgo: 1 }),
    issue({ key: 'O-1', notes: [{ id: 'n', body: 'a note', author: 'Z', atHoursAgo: 5 }] }),
    issue({ key: 'OLD-1', ageHours: 200, statusChangedHoursAgo: 90, updatedHoursAgo: 90 })
  ] };
  const d = buildDelta(board);
  assert.deepEqual(d.new.map((i) => i.key), ['N-1']);
  assert.deepEqual(d.moved.map((i) => i.key), ['M-1']);
  assert.deepEqual(d.closed.map((i) => i.key), ['C-1']);
  assert.deepEqual(d.reassigned.map((i) => i.key), ['R-1']);
  assert.deepEqual(d.commented.map((i) => i.key), ['O-1']);
  assert.equal(d.counts.new + d.counts.moved + d.counts.closed + d.counts.reassigned + d.counts.commented, 5);
});

test('a closed issue does not also count as moved', () => {
  const board = { id: 'b', name: 'B', lastHandoverHoursAgo: 8, issues: [issue({ statusCategory: 'done', statusChangedHoursAgo: 2, closedHoursAgo: 2 })] };
  const d = buildDelta(board);
  assert.equal(d.moved.length, 0);
  assert.equal(d.closed.length, 1);
});
