export default class RuntimeMarks {
  static OWNER = 'luma-preview';
  static SOURCE = 'Preview';

  static apply(monaco, openFiles, errors) {
    for (const [path, file] of openFiles.entries()) {
      if (file.image || !file.model) continue;
      const own = errors.filter((error) => error.path === path);
      monaco.editor.setModelMarkers(file.model, RuntimeMarks.OWNER, own.map((error) => RuntimeMarks._marker(monaco, file.model, error)));
    }
  }

  static _marker(monaco, model, { line, message }) {
    const at = Math.min(Math.max(1, line), model.getLineCount());
    return {
      severity: monaco.MarkerSeverity.Error,
      source: RuntimeMarks.SOURCE,
      message: String(message || ''),
      startLineNumber: at,
      startColumn: model.getLineFirstNonWhitespaceColumn(at) || 1,
      endLineNumber: at,
      endColumn: model.getLineMaxColumn(at),
    };
  }
}
