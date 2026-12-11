// Live Jira Cloud adapter, written against Jira Cloud REST v3.
// NOT exercised during the build window: no Jira credentials were used. See the README.
export class JiraSource {
  constructor({ JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN }) {
    this.baseUrl = String(JIRA_BASE_URL).replace(/\/$/, '');
    this.auth = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');
  }

  async request(path, init = {}) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { accept: 'application/json', 'content-type': 'application/json', authorization: this.auth, ...(init.headers || {}) }
    });
    if (!res.ok) throw new Error(`Jira ${path} failed: ${res.status} ${await res.text()}`);
    return res.json();
  }

  async listProjects() {
    const data = await this.request('/rest/api/3/project/search?maxResults=50');
    return data.values.map((p) => ({ id: p.key.toLowerCase(), name: p.name, source: 'jira' }));
  }

  async fetchBoard(projectKey) {
    const jql = encodeURIComponent(`project = ${projectKey} ORDER BY updated DESC`);
    const data = await this.request(
      `/rest/api/3/search?jql=${jql}&maxResults=100&fields=summary,status,assignee,priority,labels,duedate,created,updated,issuetype,comment`
    );
    const now = Date.now();
    const hours = (iso) => (iso ? (now - new Date(iso).getTime()) / 3600000 : null);
    return {
      id: projectKey.toLowerCase(),
      name: projectKey,
      source: 'jira',
      baseUrl: this.baseUrl,
      shiftHours: 8,
      lastHandoverHoursAgo: 8,
      issues: data.issues.map((issue) => {
        const f = issue.fields;
        const cat = f.status?.statusCategory?.key;
        const statusCategory = cat === 'done' ? 'done' : cat === 'indeterminate' ? 'in_progress' : 'todo';
        return {
          key: issue.key,
          summary: f.summary,
          type: f.issuetype?.name || 'Task',
          status: f.status?.name || 'Unknown',
          statusCategory,
          assignee: f.assignee?.displayName || null,
          priority: f.priority?.name || 'Medium',
          labels: f.labels || [],
          dueInDays: f.duedate ? Math.ceil((new Date(f.duedate).getTime() - now) / 86400000) : null,
          ageHours: hours(f.created) ?? 0,
          updatedHoursAgo: hours(f.updated) ?? 0,
          statusChangedHoursAgo: hours(f.updated) ?? 0,
          assigneeChangedHoursAgo: null,
          closedHoursAgo: statusCategory === 'done' ? hours(f.updated) : null,
          url: `${this.baseUrl}/browse/${issue.key}`,
          notes: (f.comment?.comments || []).slice(-5).map((c) => ({
            id: c.id,
            body: c.body,
            author: c.author?.displayName || 'Unknown',
            atHoursAgo: hours(c.created) ?? 0
          }))
        };
      })
    };
  }

  async addComment(issueKey, body) {
    return this.request(`/rest/api/3/issue/${issueKey}/comment`, { method: 'POST', body: JSON.stringify({ body }) });
  }
}
