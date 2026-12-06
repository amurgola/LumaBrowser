class HubSiteSetups {
  constructor({ siteSetup = null, setups = [] }) {
    this._siteSetup = siteSetup && typeof siteSetup.register === 'function' ? siteSetup : null;
    this._setups = setups;
  }

  register() {
    if (!this._siteSetup) return 0;
    for (const setup of this._setups) this._siteSetup.register(setup.offer());
    return this._setups.length;
  }

  refresh() {
    if (this._siteSetup && typeof this._siteSetup.refresh === 'function') this._siteSetup.refresh();
  }
}

module.exports = HubSiteSetups;
