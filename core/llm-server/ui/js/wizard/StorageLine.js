import ByteFormatter from '../format/ByteFormatter.js';

export default class StorageLine {
  static HEADROOM = 1.1;

  static async fill(live, needBytes, api) {
    if (!api || !api.getStorageInfo) return;
    StorageLine._show(live, { key: 'storage', checking: true, path: '', freeText: '', tight: false, run: () => {} });
    let result;
    try { result = await api.getStorageInfo(); } catch (_) { result = null; }
    if (!result || !result.success) { StorageLine._show(live, null); return; }
    StorageLine._show(live, StorageLine.entry(result, needBytes, () => StorageLine._change(live, needBytes, api)));
  }

  static isTight(freeBytes, needBytes) {
    return freeBytes > 0 && needBytes > 0 && freeBytes < needBytes * StorageLine.HEADROOM;
  }

  static entry(info, needBytes, change) {
    const config = (info && info.config) || {};
    const free = Number(info && info.freeBytes) || 0;
    return {
      key: 'storage',
      checking: false,
      path: config.effectivePath || 'default location',
      freeText: free > 0 ? `${ByteFormatter.gb(free)} free` : '',
      tight: StorageLine.isTight(free, needBytes),
      run: change,
    };
  }

  static _show(live, entry) {
    const pane = live();
    if (pane) pane.storage = entry ? [entry] : [];
  }

  static async _change(live, needBytes, api) {
    try {
      const picked = await api.pickModelsDir();
      if (!picked || !picked.success || picked.canceled || !picked.dir) return;
      await api.setModelsDir(picked.dir);
      await StorageLine.fill(live, needBytes, api);
    } catch (_) {}
  }
}
