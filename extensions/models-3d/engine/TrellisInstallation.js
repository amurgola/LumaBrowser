const fs = require('fs');
const path = require('path');
const TrellisRuntimeCatalog = require('./TrellisRuntimeCatalog');

class TrellisInstallation {
  static SEARCH_DEPTH = 4;
  static MANIFEST = 'manifest.json';

  static find(runtimesRoot, catalog = TrellisRuntimeCatalog.shared) {
    for (const id of TrellisRuntimeCatalog.PREFERENCE) {
      const binaryPath = TrellisInstallation.binaryOf(runtimesRoot, id, catalog);
      if (binaryPath) return { id, binaryPath, backend: catalog.getById(id).backend, release: TrellisInstallation.releaseOf(runtimesRoot, id) };
    }
    return null;
  }

  static binaryOf(runtimesRoot, id, catalog = TrellisRuntimeCatalog.shared) {
    const entry = catalog.getById(id);
    if (!entry) return null;
    const dir = path.join(runtimesRoot, id);
    const manifest = TrellisInstallation._manifest(dir);
    if (manifest && manifest.binaryPath && fs.existsSync(manifest.binaryPath)) return manifest.binaryPath;
    return TrellisInstallation._search(dir, catalog.getBinaryNames(entry) || [], TrellisInstallation.SEARCH_DEPTH);
  }

  static releaseOf(runtimesRoot, id) {
    const manifest = TrellisInstallation._manifest(path.join(runtimesRoot, id));
    return manifest && manifest.release && typeof manifest.release === 'object' ? manifest.release : null;
  }

  static _manifest(dir) {
    try { return JSON.parse(fs.readFileSync(path.join(dir, TrellisInstallation.MANIFEST), 'utf8')); } catch (_) { return null; }
  }

  static _search(dir, names, depth) {
    for (const name of names) {
      const candidate = path.join(dir, name);
      try { if (fs.statSync(candidate).isFile()) return candidate; } catch (_) {}
    }
    if (depth <= 0) return null;
    for (const child of TrellisInstallation._folders(dir)) {
      const found = TrellisInstallation._search(child, names, depth - 1);
      if (found) return found;
    }
    return null;
  }

  static _folders(dir) {
    try {
      return fs.readdirSync(dir, { withFileTypes: true }).filter((child) => child.isDirectory()).map((child) => path.join(dir, child.name));
    } catch (_) {
      return [];
    }
  }
}

module.exports = TrellisInstallation;
