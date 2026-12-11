// The whole reason Shiftbrief exists: a small, named, testable set of rules.
// Every item that reaches a bucket carries the rule code and a plain sentence saying why.
// Order matters: an issue lands in the first bucket whose rule matches, so the brief never double counts.

export const RULES = {
  blocked_status: {
    bucket: 'waiting_on',
    why: (i) => `Status is "${i.status}", so this is not moving until someone else acts.`
  },
  waiting_label: {
    bucket: 'waiting_on',
    why: () => 'Carries the waiting label, which means a person outside the team owes us an answer.'
  },
  stale_in_progress: {
    bucket: 'needs_action',
    why: (i, t) => `In progress with no update for ${Math.floor(i.updatedHoursAgo)} hours (threshold ${t.staleHours}h).`
  },
  high_priority_idle: {
    bucket: 'needs_action',
    why: (i, t) => `${i.priority} priority in progress and untouched for ${Math.floor(i.updatedHoursAgo)} hours, more than this ${t.shiftHours}h shift.`
  },
  due_soon: {
    bucket: 'at_risk',
    why: (i, t) => `Due in ${i.dueInDays} day(s) and not done (threshold ${t.dueSoonDays}d).`
  },
  unassigned_critical: {
    bucket: 'at_risk',
    why: (i) => `${i.priority} priority with nobody assigned.`
  },
  stalled_five_days: {
    bucket: 'at_risk',
    why: (i, t) => `In progress, untouched for ${Math.floor(i.updatedHoursAgo)} hours (threshold ${t.stallHours}h).`
  },
  updated_inside_window: {
    bucket: 'changed',
    why: (i, t) => `Updated ${Math.floor(i.updatedHoursAgo)} hours ago, inside this ${t.shiftHours}h shift.`
  }
};

export const DEFAULTS = {
  shiftHours: 8,
  staleHours: 48,
  stallHours: 120,
  dueSoonDays: 3,
  handoverNoteLabel: 'handover'
};

export function matchRule(issue, thresholds) {
  const t = { ...DEFAULTS, ...thresholds };
  if (issue.statusCategory === 'done') return null;
  const status = String(issue.status || '').toLowerCase();
  const labels = (issue.labels || []).map((l) => String(l).toLowerCase());
  if (/block(ed)?/.test(status)) return 'blocked_status';
  if (status.includes('waiting')) return 'waiting_label';
  if (labels.includes('waiting')) return 'waiting_label';
  if (issue.statusCategory === 'in_progress' && issue.updatedHoursAgo >= t.staleHours) return 'stale_in_progress';
  if ((issue.priority === 'Highest' || issue.priority === 'High') && issue.statusCategory === 'in_progress' && issue.updatedHoursAgo >= t.shiftHours) {
    return 'high_priority_idle';
  }
  if (issue.dueInDays !== null && issue.dueInDays !== undefined && issue.dueInDays <= t.dueSoonDays) return 'due_soon';
  if (issue.priority === 'Highest' && !issue.assignee) return 'unassigned_critical';
  if (issue.statusCategory === 'in_progress' && issue.updatedHoursAgo >= t.stallHours) return 'stalled_five_days';
  if (issue.updatedHoursAgo <= t.shiftHours) return 'updated_inside_window';
  return null;
}

export function buildBrief(board, { now = Date.now(), thresholds = {} } = {}) {
  const t = { ...DEFAULTS, ...thresholds, shiftHours: thresholds.shiftHours ?? board.shiftHours ?? DEFAULTS.shiftHours };
  const buckets = { needs_action: [], waiting_on: [], at_risk: [], changed: [] };
  for (const issue of board.issues) {
    const code = matchRule(issue, t);
    if (!code) continue;
    const rule = RULES[code];
    buckets[rule.bucket].push({
      key: issue.key,
      summary: issue.summary,
      status: issue.status,
      assignee: issue.assignee,
      priority: issue.priority,
      dueInDays: issue.dueInDays,
      updatedHoursAgo: issue.updatedHoursAgo,
      rule: code,
      why: rule.why(issue, t),
      url: issue.url
    });
  }
  for (const k of Object.keys(buckets)) {
    buckets[k].sort((a, b) => rank(b) - rank(a) || a.updatedHoursAgo - b.updatedHoursAgo);
  }
  return {
    board: { id: board.id, name: board.name, source: board.source },
    generated_at: new Date(now).toISOString(),
    shift_hours: t.shiftHours,
    thresholds: { stale_hours: t.staleHours, stall_hours: t.stallHours, due_soon_days: t.dueSoonDays },
    counts: Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, v.length])),
    buckets
  };
}

function rank(item) {
  const p = { Highest: 4, High: 3, Medium: 2, Low: 1, Lowest: 0 }[item.priority] ?? 0;
  return p * 10 - (item.dueInDays ?? 99);
}
