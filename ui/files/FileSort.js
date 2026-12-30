export default class FileSort {
  static COLUMNS = ['name', 'modified', 'size', 'kind'];

  static sort(entries, { by = 'name', descending = false } = {}) {
    const compare = FileSort._BY[by] || FileSort._BY.name;
    const direction = descending ? -1 : 1;
    return [...entries].sort((a, b) => FileSort._foldersFirst(a, b) || direction * compare(a, b) || FileSort._byName(a, b));
  }

  static _foldersFirst(a, b) {
    return a.folder === b.folder ? 0 : (a.folder ? -1 : 1);
  }

  static _byName(a, b) {
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  }

  static _BY = {
    name: (a, b) => FileSort._byName(a, b),
    modified: (a, b) => (a.modifiedMs || 0) - (b.modifiedMs || 0),
    size: (a, b) => (a.size || 0) - (b.size || 0),
    kind: (a, b) => a.kind.localeCompare(b.kind),
  };
}
