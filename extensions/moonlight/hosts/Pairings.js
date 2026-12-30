class Pairings {
  static WAITING = 'waiting';
  static FAILED = 'failed';
  static WEB_PORT_OFFSET = 1;

  constructor() {
    this._byHost = new Map();
  }

  start(client, hostId, onPaired) {
    return new Promise((resolve, reject) => {
      this._byHost.set(hostId, { state: Pairings.WAITING, pin: '', pinPageUrl: '', error: '' });
      Pairings._pinPageUrl(client, hostId)
        .then((pinPageUrl) => client.pair(hostId, (pin) => resolve(this._waitingFor(hostId, pin, pinPageUrl))))
        .then(() => this._paired(hostId, onPaired))
        .catch((error) => { this._fail(hostId, error.message); reject(error); });
    });
  }

  of(hostId) {
    return this._byHost.get(hostId) || null;
  }

  isWaiting() {
    return [...this._byHost.values()].some((pairing) => pairing.state === Pairings.WAITING);
  }

  forget(hostId) {
    this._byHost.delete(hostId);
  }

  _paired(hostId, onPaired) {
    this._byHost.delete(hostId);
    Promise.resolve().then(onPaired).catch(() => {});
  }

  _waitingFor(hostId, pin, pinPageUrl) {
    if (this._byHost.has(hostId)) this._byHost.set(hostId, { state: Pairings.WAITING, pin, pinPageUrl, error: '' });
    return { pin, pinPageUrl };
  }

  _fail(hostId, message) {
    if (this._byHost.has(hostId)) this._byHost.set(hostId, { state: Pairings.FAILED, pin: '', pinPageUrl: '', error: message });
  }

  static async _pinPageUrl(client, hostId) {
    const host = await client.host(hostId);
    return `https://${host.address}:${Number(host.http_port) + Pairings.WEB_PORT_OFFSET}/pin`;
  }
}

module.exports = Pairings;
