import WorkspacePath from '../WorkspacePath.js';

export default class SearchResults {
  static rows(matches, collapsed) {
    const rows = [];
    for (const [path, group] of SearchResults._byFile(matches)) {
      const open = !collapsed.has(path);
      rows.push(SearchResults._fileRow(path, group.length, open));
      if (open) group.forEach((match, index) => rows.push(SearchResults._matchRow(match, index)));
    }
    return rows;
  }

  static summary(matches, truncated) {
    if (!matches.length) return 'No results.';
    const files = SearchResults._byFile(matches).size;
    const counted = `${matches.length} ${matches.length === 1 ? 'result' : 'results'} in ${files} ${files === 1 ? 'file' : 'files'}`;
    return truncated ? `The first ${counted}. Narrow the search to see the rest.` : `${counted}.`;
  }

  static _byFile(matches) {
    const groups = new Map();
    for (const match of matches) {
      if (!groups.has(match.path)) groups.set(match.path, []);
      groups.get(match.path).push(match);
    }
    return groups;
  }

  static _fileRow(path, count, open) {
    return {
      key: 'file:' + path, kind: 'file', path, open,
      name: WorkspacePath.baseName(path), dir: WorkspacePath.parentOf(path), count: String(count),
    };
  }

  static _matchRow(match, index) {
    const text = String(match.text || '');
    const placed = match.matchStart >= 0 && match.matchLength > 0;
    const start = placed ? match.matchStart : text.length;
    const end = placed ? match.matchStart + match.matchLength : text.length;
    return {
      key: `match:${match.path}:${match.line}:${index}`, kind: 'match', path: match.path,
      line: match.line, column: placed ? match.column : 1, length: placed ? match.matchLength : 0,
      lineText: String(match.line), before: text.slice(0, start), hit: text.slice(start, end), after: text.slice(end),
    };
  }
}
