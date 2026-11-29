const path = require('path');
const DashboardContribution = require('../../shell/extensions/DashboardContribution');

class DashboardWidgetAssets {
  constructor(getExtensionManager) {
    this._getExtensionManager = typeof getExtensionManager === 'function' ? getExtensionManager : () => null;
  }

  resolve(relPath) {
    const text = String(relPath || '').replace(/^\/+/, '');
    const slash = text.indexOf('/');
    if (slash <= 0 || text.includes('\0')) return { status: 404 };
    const manifest = this._manifestOf(text.slice(0, slash));
    if (!manifest || !manifest._dir) return { status: 404 };
    const wanted = path.resolve(manifest._dir, text.slice(slash + 1));
    if (!DashboardContribution.publishedFiles(manifest).includes(wanted)) return { status: 403 };
    return { dir: manifest._dir, file: path.relative(manifest._dir, wanted) };
  }

  _manifestOf(extensionId) {
    if (!DashboardContribution.ID_PATTERN.test(extensionId)) return null;
    const manager = this._getExtensionManager();
    const ext = manager && typeof manager.getExtension === 'function' ? manager.getExtension(extensionId) : null;
    return ext && ext.manifest ? ext.manifest : null;
  }
}

module.exports = DashboardWidgetAssets;
