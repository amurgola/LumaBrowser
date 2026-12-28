export default class CodeProjectsApi {
  static BASE = '/api/ext/code-mode/projects';

  static async home() {
    return (await CodeProjectsApi._call('/home', 'GET')).dir || '';
  }

  static async open(folderPath) {
    return (await CodeProjectsApi._call('/open', 'POST', { path: folderPath })).projectPath;
  }

  static async create({ name, parentDir }) {
    return (await CodeProjectsApi._call('', 'POST', { name, parentDir })).projectPath;
  }

  static async _call(route, method, payload) {
    const request = payload
      ? { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
      : { method };
    const response = await fetch(CodeProjectsApi.BASE + route, request);
    const body = await response.json().catch(() => null);
    if (!response.ok || !body || !body.success) throw new Error((body && body.error) || `The app did not answer (${response.status}).`);
    return body;
  }
}
