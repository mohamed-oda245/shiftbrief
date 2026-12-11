// Two seeded boards so anyone can open the demo without a Jira account.
// Hours are stored as offsets from "now" at load time, so the brief always looks like a live board.
// Every number a judge sees comes from these objects; nothing is computed from hidden state.

const CLINIC = [
  { key: 'CLIN-101', summary: 'Insurance pre-approval stuck for three patients', type: 'Task', status: 'Blocked', statusCategory: 'in_progress', assignee: 'Hana Fathy', priority: 'Highest', labels: ['insurance', 'waiting'], dueInDays: 1, ageHours: 96, updatedHoursAgo: 74, statusChangedHoursAgo: 30, assigneeChangedHoursAgo: 74, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-102', summary: 'Lab results for morning panel not filed', type: 'Bug', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Omar Adel', priority: 'High', labels: ['lab'], dueInDays: 0, ageHours: 40, updatedHoursAgo: 52, statusChangedHoursAgo: 20, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-103', summary: 'Patient callback list for Dr. Nadia', type: 'Task', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Mariam Said', priority: 'Medium', labels: [], dueInDays: 2, ageHours: 18, updatedHoursAgo: 3, statusChangedHoursAgo: 6, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [{ id: 'n1', body: 'Called six of nine, three numbers ring out. Handing the rest to the evening shift.', author: 'Mariam Said', atHoursAgo: 3 }] },
  { key: 'CLIN-104', summary: 'X-ray machine calibration overdue', type: 'Task', status: 'Waiting on Vendor', statusCategory: 'in_progress', assignee: 'Tarek Hosny', priority: 'High', labels: [], dueInDays: 4, ageHours: 200, updatedHoursAgo: 26, statusChangedHoursAgo: 26, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-105', summary: 'New patient intake form missing Arabic labels', type: 'Story', status: 'To Do', statusCategory: 'todo', assignee: null, priority: 'Highest', labels: ['intake'], dueInDays: 6, ageHours: 120, updatedHoursAgo: 100, statusChangedHoursAgo: 100, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-106', summary: 'Evening shift handover template draft', type: 'Task', status: 'Done', statusCategory: 'done', assignee: 'Hana Fathy', priority: 'Medium', labels: ['handover'], dueInDays: null, ageHours: 60, updatedHoursAgo: 5, statusChangedHoursAgo: 5, assigneeChangedHoursAgo: null, closedHoursAgo: 5, notes: [] },
  { key: 'CLIN-107', summary: 'Pharmacy stock alert for insulin', type: 'Task', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Omar Adel', priority: 'Highest', labels: ['stock'], dueInDays: 1, ageHours: 30, updatedHoursAgo: 2, statusChangedHoursAgo: 12, assigneeChangedHoursAgo: 12, closedHoursAgo: null, notes: [{ id: 'n2', body: 'Ordered 40 units, supplier confirms tomorrow morning.', author: 'Omar Adel', atHoursAgo: 2 }] },
  { key: 'CLIN-108', summary: 'Two no-shows need rescheduling', type: 'Task', status: 'To Do', statusCategory: 'todo', assignee: 'Mariam Said', priority: 'Medium', labels: [], dueInDays: 5, ageHours: 8, updatedHoursAgo: 8, statusChangedHoursAgo: 8, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-109', summary: 'Insurance claim rejected for A. Mansour', type: 'Bug', status: 'Blocked', statusCategory: 'in_progress', assignee: 'Hana Fathy', priority: 'High', labels: ['insurance'], dueInDays: 2, ageHours: 150, updatedHoursAgo: 60, statusChangedHoursAgo: 60, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-110', summary: 'Triage queue screen frozen at reception 2', type: 'Bug', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Tarek Hosny', priority: 'Medium', labels: ['it'], dueInDays: 0, ageHours: 6, updatedHoursAgo: 1, statusChangedHoursAgo: 1, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-111', summary: 'Patient consent PDFs need archiving', type: 'Task', status: 'To Do', statusCategory: 'todo', assignee: null, priority: 'Low', labels: [], dueInDays: 12, ageHours: 240, updatedHoursAgo: 180, statusChangedHoursAgo: 180, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-112', summary: 'Shift rota for next week unpublished', type: 'Task', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Mariam Said', priority: 'Medium', labels: [], dueInDays: 3, ageHours: 70, updatedHoursAgo: 40, statusChangedHoursAgo: 40, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'CLIN-113', summary: 'Lab printer cartridge replaced', type: 'Task', status: 'Done', statusCategory: 'done', assignee: 'Omar Adel', priority: 'Low', labels: ['lab'], dueInDays: null, ageHours: 20, updatedHoursAgo: 9, statusChangedHoursAgo: 9, assigneeChangedHoursAgo: null, closedHoursAgo: 9, notes: [] },
  { key: 'CLIN-114', summary: 'Waiting on insurer portal credentials renewal', type: 'Task', status: 'Waiting on Vendor', statusCategory: 'in_progress', assignee: 'Tarek Hosny', priority: 'High', labels: ['insurance', 'waiting'], dueInDays: 3, ageHours: 400, updatedHoursAgo: 90, statusChangedHoursAgo: 90, assigneeChangedHoursAgo: 90, closedHoursAgo: null, notes: [] }
];

const RELEASE = [
  { key: 'REL-201', summary: 'Checkout fails for saved cards after token refresh', type: 'Bug', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Sara Nabil', priority: 'Highest', labels: ['payments'], dueInDays: 0, ageHours: 26, updatedHoursAgo: 58, statusChangedHoursAgo: 26, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'REL-202', summary: 'Release notes for 4.2', type: 'Task', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Karim Fouad', priority: 'Medium', labels: ['docs'], dueInDays: 2, ageHours: 48, updatedHoursAgo: 4, statusChangedHoursAgo: 10, assigneeChangedHoursAgo: 10, closedHoursAgo: null, notes: [{ id: 'n3', body: 'Draft done for API changes, still missing the migration note.', author: 'Karim Fouad', atHoursAgo: 4 }] },
  { key: 'REL-203', summary: 'Flaky integration test on order split', type: 'Bug', status: 'Blocked', statusCategory: 'in_progress', assignee: 'Sara Nabil', priority: 'High', labels: ['ci'], dueInDays: 1, ageHours: 72, updatedHoursAgo: 30, statusChangedHoursAgo: 30, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'REL-204', summary: 'Rate limiter returns 500 under burst', type: 'Bug', status: 'In Progress', statusCategory: 'in_progress', assignee: null, priority: 'Highest', labels: ['api'], dueInDays: 2, ageHours: 96, updatedHoursAgo: 130, statusChangedHoursAgo: 50, assigneeChangedHoursAgo: 50, closedHoursAgo: null, notes: [] },
  { key: 'REL-205', summary: 'Add Arabic locale to invoices', type: 'Story', status: 'To Do', statusCategory: 'todo', assignee: 'Layla Hany', priority: 'High', labels: ['i18n'], dueInDays: 3, ageHours: 150, updatedHoursAgo: 70, statusChangedHoursAgo: 70, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'REL-206', summary: 'Deprecate v1 webhooks', type: 'Story', status: 'Waiting on Legal', statusCategory: 'in_progress', assignee: 'Karim Fouad', priority: 'Medium', labels: [], dueInDays: 8, ageHours: 300, updatedHoursAgo: 20, statusChangedHoursAgo: 20, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'REL-207', summary: 'Hotfix for duplicate receipts', type: 'Bug', status: 'Done', statusCategory: 'done', assignee: 'Sara Nabil', priority: 'Highest', labels: ['payments'], dueInDays: null, ageHours: 40, updatedHoursAgo: 6, statusChangedHoursAgo: 6, assigneeChangedHoursAgo: null, closedHoursAgo: 6, notes: [] },
  { key: 'REL-208', summary: 'On-call runbook for the payments queue', type: 'Task', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Layla Hany', priority: 'Medium', labels: ['docs'], dueInDays: 4, ageHours: 60, updatedHoursAgo: 28, statusChangedHoursAgo: 28, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'REL-209', summary: 'Dashboard query times out above 30 days', type: 'Bug', status: 'To Do', statusCategory: 'todo', assignee: null, priority: 'Medium', labels: ['perf'], dueInDays: 9, ageHours: 220, updatedHoursAgo: 160, statusChangedHoursAgo: 160, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] },
  { key: 'REL-210', summary: 'Customer escalation: refund batch missing', type: 'Task', status: 'In Progress', statusCategory: 'in_progress', assignee: 'Karim Fouad', priority: 'High', labels: ['support'], dueInDays: 1, ageHours: 12, updatedHoursAgo: 1, statusChangedHoursAgo: 3, assigneeChangedHoursAgo: 3, closedHoursAgo: null, notes: [] },
  { key: 'REL-211', summary: 'Upgrade node runtime on build image', type: 'Task', status: 'Done', statusCategory: 'done', assignee: 'Layla Hany', priority: 'Low', labels: ['ci'], dueInDays: null, ageHours: 80, updatedHoursAgo: 7, statusChangedHoursAgo: 7, assigneeChangedHoursAgo: null, closedHoursAgo: 7, notes: [] },
  { key: 'REL-212', summary: 'Waiting on security review for the new admin route', type: 'Task', status: 'Waiting on Security', statusCategory: 'in_progress', assignee: 'Sara Nabil', priority: 'High', labels: ['security'], dueInDays: 2, ageHours: 44, updatedHoursAgo: 22, statusChangedHoursAgo: 22, assigneeChangedHoursAgo: null, closedHoursAgo: null, notes: [] }
];

function materialise(issues) {
  return issues.map((i) => ({ ...i, notes: i.notes.map((n) => ({ ...n })) }));
}

export function demoBoards() {
  return [
    {
      id: 'clinic-ops',
      name: 'Clinic operations',
      source: 'demo',
      description: 'Front desk, insurance and lab work for a two-room clinic on a three-shift day.',
      shiftHours: 8,
      lastHandoverHoursAgo: 8,
      issues: materialise(CLINIC)
    },
    {
      id: 'release-4-2',
      name: 'Release 4.2',
      source: 'demo',
      description: 'A product team shipping a release, with payments, CI and docs in flight.',
      shiftHours: 8,
      lastHandoverHoursAgo: 8,
      issues: materialise(RELEASE)
    }
  ];
}
