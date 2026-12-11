// One store in front of the board source, so the tools never care where the board came from.
// Notes written during a demo session live in memory for that session. The Jira source writes a
// real comment; see src/sources/jira.js and the README.

import { demoBoards } from '../sources/demo.js';
import { JiraSource } from '../sources/jira.js';

export function createStore({ boards = demoBoards(), source = 'demo', jira = null } = {}) {
  const byId = new Map(boards.map((b) => [b.id, b]));
  const sessionNotes = [];
  const store = {
    source,
    jira,
    listBoards() {
      return [...byId.values()].map((b) => ({
        id: b.id,
        name: b.name,
        source: b.source,
        description: b.description,
        issues: b.issues.length,
        shift_hours: b.shiftHours,
        last_handover_hours_ago: b.lastHandoverHoursAgo
      }));
    },
    getBoard(id) {
      const b = byId.get(id);
      if (!b) throw new Error(`Unknown board "${id}". Call list_boards for the ids this server knows.`);
      return b;
    },
    async addNote(boardId, issueKey, body, author = 'Shiftbrief') {
      const board = store.getBoard(boardId);
      const issue = board.issues.find((i) => i.key.toLowerCase() === String(issueKey).toLowerCase());
      if (!issue) throw new Error(`No issue ${issueKey} on board ${boardId}.`);
      let storedIn = 'session memory';
      if (source === 'jira' && jira) {
        await jira.addComment(issue.key, body);
        storedIn = 'jira comment';
      }
      const note = { id: `note-${sessionNotes.length + 1}`, body, author, atHoursAgo: 0 };
      issue.notes = [note, ...(issue.notes || [])];
      issue.updatedHoursAgo = 0;
      sessionNotes.push({ boardId, issueKey: issue.key, ...note });
      return { board: boardId, issue: issue.key, ...note, stored_in: storedIn };
    },
    sessionNotes() {
      return [...sessionNotes];
    }
  };
  return store;
}

export function storeFromEnv(env = {}) {
  if (env.JIRA_BASE_URL && env.JIRA_EMAIL && env.JIRA_API_TOKEN) {
    return createStore({ boards: [], source: 'jira', jira: new JiraSource(env) });
  }
  return createStore();
}
