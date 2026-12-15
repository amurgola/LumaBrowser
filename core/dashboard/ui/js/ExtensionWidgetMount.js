import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import ExtensionWidgetHost from './ExtensionWidgetHost.js';

export default class ExtensionWidgetMount {
  static NO_MOUNT = 'This widget\'s module has no default export with a mount(root, host) function.';
  static ERROR = '<pre class="cm-live-err" res="message"></pre>';

  static importer = (url) => import(url);

  static async mount(root, meta, api, nav = null) {
    if (!root || root.dataset.mounted === '1') return { dispose: () => {} };
    root.dataset.mounted = '1';
    try {
      return await ExtensionWidgetMount._mountInto(root, meta, api, nav);
    } catch (e) {
      ExtensionWidgetMount._showError(root, e);
      return { dispose: () => {} };
    }
  }

  static async _mountInto(root, meta, api, nav) {
    const mod = await ExtensionWidgetMount.importer(meta.url);
    const widget = mod && mod.default;
    if (!widget || typeof widget.mount !== 'function') throw new Error(ExtensionWidgetMount.NO_MOUNT);
    const host = ExtensionWidgetHost.create(api, meta.extensionId, nav);
    const teardown = await widget.mount(root, host);
    return { dispose: () => ExtensionWidgetMount._dispose(teardown) };
  }

  static _dispose(teardown) {
    if (typeof teardown !== 'function') return;
    try {
      const out = teardown();
      if (out && typeof out.catch === 'function') out.catch(() => {});
    } catch (_) {}
  }

  static _showError(root, err) {
    new ResonantView({ markup: ExtensionWidgetMount.ERROR, state: { message: String((err && err.message) || err) } }).mount(root).flush();
  }
}
