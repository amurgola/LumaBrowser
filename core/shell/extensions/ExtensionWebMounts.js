class ExtensionWebMounts {
  static PREFIX = '/auth';

  constructor() {
    this._unmounts = new Map();
  }

  static pathFor(extensionId) {
    return `${ExtensionWebMounts.PREFIX}/${extensionId}`;
  }

  mount(extensionId, router, host) {
    this.unregisterByExtension(extensionId);
    const path = ExtensionWebMounts.pathFor(extensionId);
    this._unmounts.set(extensionId, host.registerWebMount(path, { router }));
    return path;
  }

  unregisterByExtension(extensionId) {
    const unmount = this._unmounts.get(extensionId);
    if (!unmount) return 0;
    this._unmounts.delete(extensionId);
    unmount();
    return 1;
  }

  static shared = new ExtensionWebMounts();
}

module.exports = ExtensionWebMounts;
