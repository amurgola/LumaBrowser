export default class ProblemList {
  static ERROR = 8;
  static WARNING = 4;

  static collect(monaco, openFiles) {
    const rows = [];
    for (const [path, file] of openFiles.entries()) {
      if (file.image || !file.model) continue;
      for (const marker of monaco.editor.getModelMarkers({ resource: file.model.uri })) {
        if (marker.severity >= ProblemList.WARNING) rows.push(ProblemList._row(path, marker, rows.length));
      }
    }
    return rows.sort(ProblemList._bySeverityThenPlace);
  }

  static counts(rows) {
    const errors = rows.filter((row) => row.severity === 'error').length;
    return { errors, warnings: rows.length - errors };
  }

  static _row(path, marker, index) {
    return {
      key: `${path}:${marker.startLineNumber}:${marker.startColumn}:${index}`,
      path,
      line: marker.startLineNumber,
      column: marker.startColumn,
      severity: marker.severity >= ProblemList.ERROR ? 'error' : 'warning',
      message: String(marker.message || ''),
      where: `${path}:${marker.startLineNumber}`,
    };
  }

  static _bySeverityThenPlace(a, b) {
    if (a.severity !== b.severity) return a.severity === 'error' ? -1 : 1;
    if (a.path !== b.path) return a.path < b.path ? -1 : 1;
    return a.line - b.line || a.column - b.column;
  }
}
