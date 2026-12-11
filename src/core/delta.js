// What changed since the last handover. Same idea as the brief: named facts, no guessing.

export function buildDelta(board, { lastHandoverHoursAgo = board.lastHandoverHoursAgo ?? board.shiftHours } = {}) {
  const since = lastHandoverHoursAgo;
  const delta = { new: [], moved: [], closed: [], reassigned: [], commented: [] };
  for (const i of board.issues) {
    const base = { key: i.key, summary: i.summary, status: i.status, assignee: i.assignee, url: i.url };
    if (i.ageHours <= since) delta.new.push({ ...base, created_hours_ago: i.ageHours });
    if (i.statusChangedHoursAgo <= since && i.statusCategory !== 'done') {
      delta.moved.push({ ...base, changed_hours_ago: i.statusChangedHoursAgo });
    }
    if (i.statusCategory === 'done' && i.closedHoursAgo !== null && i.closedHoursAgo <= since) {
      delta.closed.push({ ...base, closed_hours_ago: i.closedHoursAgo });
    }
    if (i.assigneeChangedHoursAgo !== null && i.assigneeChangedHoursAgo <= since) {
      delta.reassigned.push({ ...base, assigned_hours_ago: i.assigneeChangedHoursAgo });
    }
    for (const n of i.notes || []) {
      if (n.atHoursAgo <= since) {
        delta.commented.push({ ...base, author: n.author, body: n.body, hours_ago: n.atHoursAgo });
      }
    }
  }
  return {
    board: { id: board.id, name: board.name },
    since_hours_ago: since,
    counts: Object.fromEntries(Object.entries(delta).map(([k, v]) => [k, v.length])),
    ...delta
  };
}
