// The five tools. Registered once here, used by every transport: stdio, HTTP, and the demo page.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { buildBrief } from './core/rules.js';
import { buildDelta } from './core/delta.js';

export const TOOL_NAMES = [
  'list_boards',
  'get_shift_brief',
  'get_delta_since_last_handover',
  'add_handover_note',
  'search_issues'
];

const json = (obj) => ({ content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] });

export function createServer(store, { name = 'shiftbrief', version = '0.1.0' } = {}) {
  const server = new McpServer({ name, version });

  server.registerTool(
    'list_boards',
    {
      title: 'List boards',
      description: 'Boards this server can read, with how many issues each holds and when the last handover was.',
      inputSchema: {}
    },
    async () => json({ source: store.source, boards: store.listBoards() })
  );

  server.registerTool(
    'get_shift_brief',
    {
      title: 'Get shift brief',
      description:
        'The handover brief for one board: what needs action now, what is waiting on someone else, what is at risk, and what changed this shift. Every item carries the rule that put it there.',
      inputSchema: {
        board: z.string().describe('Board id from list_boards'),
        shift_hours: z.number().positive().max(72).optional().describe('Length of the shift in hours, default 8')
      }
    },
    async ({ board, shift_hours }) => {
      const b = store.getBoard(board);
      const brief = buildBrief(b, { thresholds: shift_hours ? { shiftHours: shift_hours } : {} });
      return json(brief);
    }
  );

  server.registerTool(
    'get_delta_since_last_handover',
    {
      title: 'Get delta since the last handover',
      description: 'What changed on the board since the last handover: new, moved, closed, reassigned, commented.',
      inputSchema: { board: z.string().describe('Board id from list_boards') }
    },
    async ({ board }) => json(buildDelta(store.getBoard(board)))
  );

  server.registerTool(
    'add_handover_note',
    {
      title: 'Add handover note',
      description:
        'Record why an issue is where it is, so the next shift inherits the reason and not just the status. Writes a Jira comment when the server is pointed at a real project.',
      inputSchema: {
        board: z.string().describe('Board id from list_boards'),
        issue_key: z.string().describe('Issue key, for example CLIN-102'),
        note: z.string().min(3).max(2000).describe('The handover note, in the words the next shift needs'),
        author: z.string().optional().describe('Who is leaving the note')
      }
    },
    async ({ board, issue_key, note, author }) => json(await store.addNote(board, issue_key, note, author))
  );

  server.registerTool(
    'search_issues',
    {
      title: 'Search issues',
      description: 'Find issues on a board by text in the key, summary, assignee or labels.',
      inputSchema: {
        board: z.string().describe('Board id from list_boards'),
        query: z.string().min(1).describe('Text to look for')
      }
    },
    async ({ board, query }) => {
      const b = store.getBoard(board);
      const q = query.toLowerCase();
      const hits = b.issues
        .filter((i) => [i.key, i.summary, i.assignee || '', i.status, ...(i.labels || [])].join(' ').toLowerCase().includes(q))
        .map((i) => ({ key: i.key, summary: i.summary, status: i.status, assignee: i.assignee, priority: i.priority, url: i.url }));
      return json({ board: b.id, query, count: hits.length, issues: hits });
    }
  );

  return server;
}
