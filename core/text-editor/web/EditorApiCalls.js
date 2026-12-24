class EditorApiCalls {
  static BAD_REQUEST = 400;
  static NOT_FOUND = 404;
  static OK = 200;

  static CALLS = [
    ['GET', 'capabilities', (service) => service.capabilities()],
    ['PUT', 'capabilities', (service, { body }) => service.chooseAi(body)],
    ['GET', 'models', (service) => service.models()],
    ['POST', 'tools/:name', (service, { params, body, signal }) => service.runTool(params.name, body.context, { ...(body.args || {}), signal })],
    ['POST', 'actions', (service, { body }) => service.selectionActions(body.context)],
    ['POST', 'mentions', (service, { body }) => service.searchMentions(body.query, body.context)],
    ['POST', 'mentions/context', (service, { body }) => service.mentionContext(body.item, body.context)],
  ];

  static async answer(service, { method, path, body, signal }) {
    const found = EditorApiCalls.find(method, path);
    if (!found) return EditorApiCalls._failure(EditorApiCalls.NOT_FOUND, `The editor has no call ${method} ${path}`);
    try {
      const data = await found.run(service, { params: found.params, body: body && typeof body === 'object' ? body : {}, signal });
      return { status: EditorApiCalls.OK, reply: { success: true, data } };
    } catch (error) {
      return EditorApiCalls._failure(EditorApiCalls.BAD_REQUEST, error.message);
    }
  }

  static find(method, path) {
    const segments = EditorApiCalls._segments(path);
    for (const [callMethod, pattern, run] of EditorApiCalls.CALLS) {
      const params = callMethod === String(method).toUpperCase() ? EditorApiCalls._match(pattern.split('/'), segments) : null;
      if (params) return { run, params };
    }
    return null;
  }

  static _segments(path) {
    return String(path || '').split('?')[0].split('/').filter(Boolean).map((segment) => decodeURIComponent(segment));
  }

  static _match(pattern, segments) {
    if (pattern.length !== segments.length) return null;
    const params = {};
    for (let index = 0; index < pattern.length; index += 1) {
      if (pattern[index].startsWith(':')) params[pattern[index].slice(1)] = segments[index];
      else if (pattern[index] !== segments[index]) return null;
    }
    return params;
  }

  static _failure(status, error) {
    return { status, reply: { success: false, error } };
  }
}

module.exports = EditorApiCalls;
