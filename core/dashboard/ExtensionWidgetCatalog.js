const DashboardContribution = require('../shell/extensions/DashboardContribution');

class ExtensionWidgetCatalog {
  constructor(getExtensionManager) {
    this._getManager = typeof getExtensionManager === 'function' ? getExtensionManager : () => null;
  }

  list() {
    return this._each(DashboardContribution.widgets, (extensionId, widget, url) => ExtensionWidgetCatalog._entry(extensionId, widget, url));
  }

  pages() {
    return this._each(DashboardContribution.pages, (extensionId, page, url) => ({
      pageId: DashboardContribution.rootId(extensionId, page.id), extensionId, id: page.id, title: page.title, url,
    }));
  }

  _each(read, make) {
    const manager = this._getManager();
    if (!manager || !manager.extensions || typeof manager.extensions.values !== 'function') return [];
    const out = [];
    for (const [extensionId, ext] of manager.extensions) {
      const manifest = ext && ext.manifest;
      if (!manifest) continue;
      for (const contribution of read(manifest)) {
        const url = DashboardContribution.widgetUrl(extensionId, contribution.file);
        if (url) out.push(make(extensionId, contribution, url));
      }
    }
    return out;
  }

  static _entry(extensionId, widget, url) {
    return {
      rootId: DashboardContribution.rootId(extensionId, widget.id),
      extensionId,
      widgetId: widget.id,
      title: widget.title,
      url,
      w: widget.w,
      h: widget.h,
      context: widget.context,
    };
  }
}

module.exports = ExtensionWidgetCatalog;
