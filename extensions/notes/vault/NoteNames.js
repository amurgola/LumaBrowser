const EXTENSION = '.md';
const MAX_LENGTH = 120;
const FORBIDDEN = /[\\/:*?"<>|[\]#^\u0000-\u001f]/;

class NoteNames {
  static EXTENSION = EXTENSION;

  static title(value, what = 'note') {
    const name = String(value == null ? '' : value).trim();
    if (!name) throw new Error(`A ${what} needs a name.`);
    if (name.length > MAX_LENGTH) throw new Error(`A ${what} name can be at most ${MAX_LENGTH} characters.`);
    if (FORBIDDEN.test(name)) throw new Error(`A ${what} name cannot hold any of these: \\ / : * ? " < > | [ ] # ^`);
    if (name.startsWith('.')) throw new Error(`A ${what} name cannot start with a dot.`);
    return name;
  }

  static path(value) {
    const raw = String(value == null ? '' : value);
    if (/^([a-zA-Z]:)?[\\/]/.test(raw) || raw.includes('\u0000')) throw new Error(`"${raw}" is not a path inside the vault.`);
    const segments = raw.replace(/\\/g, '/').split('/').filter((segment) => segment !== '');
    for (const segment of segments) {
      if (segment === '.' || segment === '..' || segment.startsWith('.')) throw new Error(`"${raw}" is not a path inside the vault.`);
    }
    return segments.join('/');
  }

  static notePath(value) {
    const path = NoteNames.path(value);
    if (!path.toLowerCase().endsWith(EXTENSION)) throw new Error(`"${path}" is not a note (a .md file).`);
    return path;
  }

  static titleOf(notePath) {
    const file = notePath.slice(notePath.lastIndexOf('/') + 1);
    return file.slice(0, file.length - EXTENSION.length);
  }

  static folderOf(path) {
    const slash = path.lastIndexOf('/');
    return slash === -1 ? '' : path.slice(0, slash);
  }

  static join(folder, name) {
    return folder ? `${folder}/${name}` : name;
  }
}

module.exports = NoteNames;
