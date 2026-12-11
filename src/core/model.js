// The shape every board source returns. One issue object, one board object, nothing clever.
//
// issue = {
//   key, summary, type, status, statusCategory: 'todo'|'in_progress'|'done',
//   assignee: string|null, priority: 'Highest'|'High'|'Medium'|'Low'|'Lowest',
//   labels: string[], dueInDays: number|null,
//   ageHours, updatedHoursAgo, statusChangedHoursAgo, assigneeChangedHoursAgo, closedHoursAgo,
//   url, notes: [{ id, body, author, atHoursAgo }]
// }
//
// board = { id, name, source: 'demo'|'jira', description, shiftHours, lastHandoverHoursAgo, issues: [] }

export const BUCKETS = ['needs_action', 'waiting_on', 'at_risk', 'changed'];

export function issueHref(board, key) {
  if (board.source === 'jira' && board.baseUrl) return `${board.baseUrl.replace(/\/$/, '')}/browse/${key}`;
  return `#${key}`;
}

export function nowIso(now = Date.now()) {
  return new Date(now).toISOString();
}

export function hoursAgoIso(hours, now = Date.now()) {
  return new Date(now - hours * 3600 * 1000).toISOString();
}
