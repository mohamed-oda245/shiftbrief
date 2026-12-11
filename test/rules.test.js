import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBrief, matchRule, DEFAULTS } from '../src/core/rules.js';

const base = { key: 'X-1', summary: 'x', status: 'In Progress', statusCategory: 'in_progress', assignee: 'A', priority: 'Medium', labels: [], dueInDays: 10, ageHours: 100, updatedHoursAgo: 1, statusChangedHoursAgo: 1, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [], url: '#X-1' };
const t = DEFAULTS;

test('done issues never reach a bucket', () => {
  assert.equal(matchRule({ ...base, statusCategory: 'done' }, t), null);
});

test('blocked status wins over everything else', () => {
  assert.equal(matchRule({ ...base, status: 'Blocked', updatedHoursAgo: 200, dueInDays: 0 }, t), 'blocked_status');
});

test('waiting label is treated as waiting on someone else', () => {
  assert.equal(matchRule({ ...base, labels: ['waiting'] }, t), 'waiting_label');
});

test('stale in progress needs action', () => {
  assert.equal(matchRule({ ...base, updatedHoursAgo: 49 }, t), 'stale_in_progress');
});

test('high priority untouched beyond the shift needs action', () => {
  assert.equal(matchRule({ ...base, priority: 'High', updatedHoursAgo: 9 }, t), 'high_priority_idle');
});

test('high priority touched inside the shift is not idle', () => {
  assert.equal(matchRule({ ...base, priority: 'High', updatedHoursAgo: 2 }, t), 'updated_inside_window');
});

test('due soon is at risk', () => {
  assert.equal(matchRule({ ...base, status: 'To Do', statusCategory: 'todo', dueInDays: 2, updatedHoursAgo: 40 }, t), 'due_soon');
});

test('highest priority with no assignee is at risk', () => {
  assert.equal(matchRule({ ...base, status: 'To Do', statusCategory: 'todo', priority: 'Highest', assignee: null, dueInDays: 9, updatedHoursAgo: 40 }, t), 'unassigned_critical');
});

test('an untouched in-progress issue eventually counts as stalled', () => {
  assert.equal(matchRule({ ...base, updatedHoursAgo: 130 }, t), 'stale_in_progress');
});

test('an issue that matches nothing stays off the brief', () => {
  assert.equal(matchRule({ ...base, status: 'To Do', statusCategory: 'todo', dueInDays: 20, updatedHoursAgo: 100 }, t), null);
});

test('the brief counts each issue once and carries a reason on every line', () => {
  const board = { id: 'b', name: 'B', source: 'demo', shiftHours: 8, issues: [
    { ...base, key: 'A-1', updatedHoursAgo: 60 },
    { ...base, key: 'A-2', status: 'Blocked' },
    { ...base, key: 'A-3', status: 'To Do', statusCategory: 'todo', dueInDays: 1, updatedHoursAgo: 30 },
    { ...base, key: 'A-4', updatedHoursAgo: 2 }
  ] };
  const brief = buildBrief(board);
  const keys = Object.values(brief.buckets).flat().map((i) => i.key);
  assert.equal(new Set(keys).size, keys.length, 'no issue appears twice');
  for (const item of Object.values(brief.buckets).flat()) {
    assert.ok(item.rule && item.why, `${item.key} carries a rule and a reason`);
  }
  assert.equal(brief.counts.needs_action, 1);
  assert.equal(brief.counts.waiting_on, 1);
  assert.equal(brief.counts.at_risk, 1);
  assert.equal(brief.counts.changed, 1);
});
