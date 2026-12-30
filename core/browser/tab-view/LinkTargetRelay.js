class LinkTargetRelay {
  static CHANNEL = 'tab-view:link-target';

  constructor({ registry, channel }) {
    this._registry = registry;
    this._channel = channel;
    this._shown = new Map();
  }

  wire(entry) {
    if (entry.silent) return;
    const wc = entry.webContents;
    wc.on('update-target-url', (_event, url) => this._onTarget(entry, url));
    wc.on('did-navigate', () => this._onTarget(entry, ''));
  }

  onSwitched(hostId) {
    this._tell(hostId, '');
  }

  _onTarget(entry, url) {
    if (this._registry.activeIn(entry.hostId) !== entry.id) return;
    this._tell(entry.hostId, url || '');
  }

  _tell(hostId, url) {
    if ((this._shown.get(hostId) || '') === url) return;
    this._shown.set(hostId, url);
    this._channel.send(LinkTargetRelay.CHANNEL, { url }, hostId);
  }
}

module.exports = LinkTargetRelay;
