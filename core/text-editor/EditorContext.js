const CONTEXT_TYPES = ['text', 'code'];
const MAX_PATH_CHARACTERS = 400;
const MAX_ADDITIONAL_CONTEXTS = 16;
const MAX_CONTEXT_CHARACTERS = 4000;
const MAX_PROMPT_CHARACTERS = 2000;
const MAX_LABEL_CHARACTERS = 80;

class EditorContext {
  static DEFAULT_TYPE = 'text';
  static DEFAULT_TOOLS = ['suggestion', 'rewrite', 'assist', 'compose'];

  static from(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    return {
      contextType: EditorContext._contextType(source.contextType),
      model: EditorContext._text(source.model, MAX_LABEL_CHARACTERS * 4),
      initiator: EditorContext._initiator(source.initiator),
      additionalContexts: EditorContext._additionalContexts(source.additionalContexts),
      prompt: EditorContext._text(source.prompt, MAX_PROMPT_CHARACTERS),
      tools: EditorContext._tools(source.tools),
      assist: EditorContext._assist(source.assist),
      documentId: EditorContext._text(source.documentId, MAX_LABEL_CHARACTERS),
      path: EditorContext._text(source.path, MAX_PATH_CHARACTERS),
      language: EditorContext._text(source.language, MAX_LABEL_CHARACTERS),
    };
  }

  static allows(context, toolName) {
    return context.tools.includes(toolName);
  }

  static _contextType(value) {
    return CONTEXT_TYPES.includes(value) ? value : EditorContext.DEFAULT_TYPE;
  }

  static _initiator(value) {
    if (typeof value === 'string') return { kind: '', id: '', label: EditorContext._text(value, MAX_LABEL_CHARACTERS) };
    const source = value && typeof value === 'object' ? value : {};
    return {
      kind: EditorContext._text(source.kind, MAX_LABEL_CHARACTERS),
      id: EditorContext._text(source.id, MAX_LABEL_CHARACTERS),
      label: EditorContext._text(source.label, MAX_LABEL_CHARACTERS),
    };
  }

  static _additionalContexts(value) {
    if (!Array.isArray(value)) return [];
    return value
      .map((entry) => (typeof entry === 'string' ? { label: '', text: entry } : entry || {}))
      .map((entry) => ({
        label: EditorContext._text(entry.label, MAX_LABEL_CHARACTERS),
        text: EditorContext._text(entry.text, MAX_CONTEXT_CHARACTERS),
      }))
      .filter((entry) => entry.text)
      .slice(0, MAX_ADDITIONAL_CONTEXTS);
  }

  static _assist(value) {
    const source = value && typeof value === 'object' ? value : {};
    const prompt = EditorContext._text(source.prompt, MAX_PROMPT_CHARACTERS);
    return prompt ? { prompt, title: EditorContext._text(source.title, MAX_LABEL_CHARACTERS) } : null;
  }

  static _tools(value) {
    if (!Array.isArray(value)) return [...EditorContext.DEFAULT_TOOLS];
    return [...new Set(value.filter((name) => typeof name === 'string' && name))];
  }

  static _text(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }
}

module.exports = EditorContext;
