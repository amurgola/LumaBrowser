class McpToolAnswer {
  static ERROR_CHARS = 200;

  static entries(answer, listPath) {
    if (!answer || typeof answer !== 'object') return { error: 'the tool gave no answer' };
    if (answer.isError) return { error: `the tool answered with an error: ${McpToolAnswer._text(answer).slice(0, McpToolAnswer.ERROR_CHARS) || 'no detail'}` };
    const data = McpToolAnswer._data(answer);
    if (data === undefined) return { error: 'the tool\'s answer was not JSON' };
    const list = McpToolAnswer._at(data, listPath);
    if (!Array.isArray(list)) return { error: `no list at "${listPath || '(the answer itself)'}" in the tool's answer` };
    return { entries: list };
  }

  static field(value, path) {
    return McpToolAnswer._at(value, path);
  }

  static _data(answer) {
    if (answer.structuredContent && typeof answer.structuredContent === 'object') return answer.structuredContent;
    try { return JSON.parse(McpToolAnswer._text(answer)); } catch (_) { return undefined; }
  }

  static _text(answer) {
    const content = Array.isArray(answer.content) ? answer.content : [];
    return content.filter((part) => part && part.type === 'text').map((part) => String(part.text || '')).join('\n').trim();
  }

  static _at(value, path) {
    if (!path) return value;
    return String(path).split('.').reduce((current, key) => (current && typeof current === 'object' ? current[key] : undefined), value);
  }
}

module.exports = McpToolAnswer;
