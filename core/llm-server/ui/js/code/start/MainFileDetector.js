export default class MainFileDetector {
  static STEMS = ['main', 'index', 'app', 'server', 'program'];
  static CODE_EXTENSIONS = ['js', 'mjs', 'cjs', 'ts', 'jsx', 'tsx', 'py', 'go', 'rs', 'rb', 'php', 'java', 'cs', 'c', 'cpp', 'lua'];
  static OTHER_NAMES = ['index.html', 'script.js', 'manifest.js', 'style.css'];
  static SOURCE_DIRS = ['src'];
  static BUILD_DIRS = ['dist', 'build', 'out', 'node_modules'];
  static MANIFEST_MAIN = /\bmain\s*:\s*['"]([^'"]+)['"]/;

  static _ranks = null;

  static async find(folder, { expected = [] } = {}) {
    const top = await MainFileDetector._list(folder, '');
    return MainFileDetector._expected(top, expected)
      || await MainFileDetector._declared(folder, top)
      || MainFileDetector._wellKnown(top)
      || await MainFileDetector._inSourceDirs(folder, top)
      || MainFileDetector._onlyFile(top);
  }

  static _expected(entries, expected) {
    for (const name of expected) {
      const found = entries.find((entry) => entry.type === 'file' && entry.name === name);
      if (found) return found.path;
    }
    return null;
  }

  static async _declared(folder, top) {
    const named = (await MainFileDetector._packageMain(folder, top)) || (await MainFileDetector._manifestMain(folder, top));
    const path = MainFileDetector._cleanPath(named);
    if (!path) return null;
    return (await MainFileDetector._existing(folder, top, path)) || MainFileDetector._existing(folder, top, `${path}.js`);
  }

  static async _packageMain(folder, top) {
    if (!MainFileDetector._hasFile(top, 'package.json')) return null;
    try {
      const pack = JSON.parse(await folder.read('package.json'));
      return [pack.main, pack.module, pack.bin].find((value) => typeof value === 'string' && value) || null;
    } catch (_) {
      return null;
    }
  }

  static async _manifestMain(folder, top) {
    if (!MainFileDetector._hasFile(top, 'manifest.js')) return null;
    try {
      const match = MainFileDetector.MANIFEST_MAIN.exec(String(await folder.read('manifest.js') || ''));
      return match ? match[1] : null;
    } catch (_) {
      return null;
    }
  }

  static _cleanPath(named) {
    const parts = String(named || '').replace(/\\/g, '/').split('/').filter((part) => part && part !== '.');
    if (!parts.length || parts.includes('..') || /^[a-zA-Z]:$/.test(parts[0])) return null;
    return MainFileDetector.BUILD_DIRS.includes(parts[0].toLowerCase()) ? null : parts.join('/');
  }

  static async _existing(folder, top, path) {
    const cut = path.lastIndexOf('/');
    const entries = cut < 0 ? top : await MainFileDetector._list(folder, path.slice(0, cut));
    return entries.some((entry) => entry.type === 'file' && entry.path === path) ? path : null;
  }

  static _wellKnown(entries) {
    const matches = entries
      .filter((entry) => entry.type === 'file' && MainFileDetector._rankOf(entry.name) !== undefined)
      .sort((a, b) => MainFileDetector._rankOf(a.name) - MainFileDetector._rankOf(b.name));
    const found = matches.find((entry) => entry.size !== 0) || matches[0];
    return found ? found.path : null;
  }

  static async _inSourceDirs(folder, top) {
    for (const dir of MainFileDetector.SOURCE_DIRS) {
      const there = top.find((entry) => entry.type === 'dir' && entry.name === dir);
      const found = there ? MainFileDetector._wellKnown(await MainFileDetector._list(folder, there.path)) : null;
      if (found) return found;
    }
    return null;
  }

  static _onlyFile(entries) {
    const files = entries.filter((entry) => entry.type === 'file' && !entry.name.startsWith('.'));
    return files.length === 1 ? files[0].path : null;
  }

  static _hasFile(entries, name) {
    return entries.some((entry) => entry.type === 'file' && entry.name === name);
  }

  static _rankOf(name) {
    if (!MainFileDetector._ranks) {
      const names = [...MainFileDetector.STEMS.flatMap((stem) => MainFileDetector.CODE_EXTENSIONS.map((ext) => `${stem}.${ext}`)), ...MainFileDetector.OTHER_NAMES];
      MainFileDetector._ranks = new Map(names.map((known, rank) => [known, rank]));
    }
    return MainFileDetector._ranks.get(String(name).toLowerCase());
  }

  static async _list(folder, dir) {
    try {
      const entries = (await folder.list(dir)) || [];
      return entries.map((entry) => ({ ...entry, path: entry.path || (dir ? `${dir}/${entry.name}` : entry.name) }));
    } catch (_) {
      return [];
    }
  }
}
