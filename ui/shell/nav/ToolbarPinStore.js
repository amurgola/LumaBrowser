export default class ToolbarPinStore {
  static KEY = 'lumabrowser.toolbarPins.v1';

  static read() {
    try {
      const stored = JSON.parse(localStorage.getItem(ToolbarPinStore.KEY));
      return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
    } catch { return []; }
  }

  static isPinned(extensionId) {
    return ToolbarPinStore.read().includes(extensionId);
  }

  static toggle(extensionId) {
    const pinned = ToolbarPinStore.read();
    const next = pinned.includes(extensionId) ? pinned.filter((id) => id !== extensionId) : [...pinned, extensionId];
    ToolbarPinStore._write(next);
    return next.includes(extensionId);
  }

  static _write(pinned) {
    try { localStorage.setItem(ToolbarPinStore.KEY, JSON.stringify(pinned)); } catch {}
  }
}
