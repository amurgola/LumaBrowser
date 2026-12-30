const { clipboard } = require('electron');
const TabRegistry = require('./TabRegistry');
const ViewSource = require('../ViewSource');

class PageCommands {
  static COPIED = 'address-copied';

  constructor({ registry, channel, savePageAs, createTab }) {
    this._registry = registry;
    this._channel = channel;
    this._savePageAs = savePageAs;
    this._createTab = createTab;
  }

  async run(tabId, command) {
    const entry = this._registry.get(tabId);
    if (!entry) return TabRegistry.notFound(tabId);
    if (entry.silent || entry.isInternal()) return { success: false };
    switch (command) {
      case 'view-source': return this._viewSource(entry);
      case 'save-page': return this._savePageAs.save(entry);
      case 'copy-address': return this._copyAddress(entry);
      default: return { success: false };
    }
  }

  _viewSource(entry) {
    const address = ViewSource.addressFor(entry.url);
    if (!address) return { success: false };
    this._createTab(address, {
      activate: true, partition: entry.partition, windowId: entry.hostId, index: this._registry.indexOf(entry.id) + 1,
    });
    return { success: true };
  }

  async _copyAddress(entry) {
    await clipboard.writeText(entry.url);
    this._channel.sendForTab(entry, 'tab-view:accelerator', { action: PageCommands.COPIED, tabId: entry.id });
    return { success: true };
  }
}

module.exports = PageCommands;
