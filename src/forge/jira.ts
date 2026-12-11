// Jira REST calls as the signed-in user (asUser: Jira's own permissions decide, the app gains no rights of its own; D27).
// Paths go through the `route` tag so issue keys and field ids are escaped.
import api, { route } from "@forge/api";
import { JiraError, type Jira } from "../core/ports";

type Requester = ReturnType<typeof api.asUser>;

async function ok(call: string, res: { ok: boolean; status: number }) {
  if (!res.ok) throw new JiraError(res.status, call);
}

export function forgeJira(requester: Requester = api.asUser()): Jira {
  const json = { Accept: "application/json", "Content-Type": "application/json" };
  return {
    async issueInfo(issueKey) {
      const res = await requester.requestJira(route`/rest/api/3/issue/${issueKey}?fields=project,issuetype`, { headers: json });
      await ok("issueInfo", res);
      const body = await res.json();
      return { projectId: String(body.fields.project.id), isSubtask: Boolean(body.fields.issuetype?.subtask) };
    },
    async subtaskTypeId(projectId) {
      const res = await requester.requestJira(route`/rest/api/3/issue/createmeta/${projectId}/issuetypes`, { headers: json });
      await ok("subtaskTypeId", res);
      const body = await res.json();
      const types: { id: string; subtask?: boolean }[] = body.issueTypes ?? body.values ?? [];
      return types.find((x) => x.subtask)?.id;
    },
    async createSubtask(task) {
      const fields = {
        project: { id: task.projectId },
        parent: { key: task.parentKey },
        issuetype: { id: task.typeId },
        summary: task.summary,
        description: task.description,
        labels: task.labels,
      };
      const res = await requester.requestJira(route`/rest/api/3/issue`, { method: "POST", headers: json, body: JSON.stringify({ fields }) });
      await ok("createSubtask", res);
      return String((await res.json()).key);
    },
    async setProperty(issueKey, property, value) {
      const res = await requester.requestJira(route`/rest/api/3/issue/${issueKey}/properties/${property}`, {
        method: "PUT",
        headers: json,
        body: JSON.stringify(value),
      });
      await ok("setProperty", res);
    },
    async fieldValue(issueKey, fieldId) {
      const res = await requester.requestJira(route`/rest/api/3/issue/${issueKey}?fields=${fieldId}`, { headers: json });
      await ok("fieldValue", res);
      return (await res.json()).fields?.[fieldId];
    },
    async deleteIssue(issueKey) {
      const res = await requester.requestJira(route`/rest/api/3/issue/${issueKey}`, { method: "DELETE", headers: json });
      await ok("deleteIssue", res);
    },
  };
}
