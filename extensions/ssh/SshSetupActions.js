class SshSetupActions {
  static NOT_READY = 'SSH is not ready';

  constructor({ getService }) {
    this._getService = getService;
  }

  async invoke(action, payload = {}) {
    const service = this._readyService();
    if (!Object.hasOwn(SshSetupActions._HANDLERS, action)) throw new Error(`Unknown action: ${action}`);
    const reply = await SshSetupActions._HANDLERS[action](service, payload || {});
    return { ...reply, connections: service.rows() };
  }

  _readyService() {
    const service = this._getService();
    if (!service) throw new Error(SshSetupActions.NOT_READY);
    return service;
  }

  static _HANDLERS = {
    list: async () => ({}),
    create: async (service, payload) => ({ connection: service.create(payload) }),
    update: async (service, payload) => ({ connection: service.update(payload.id, payload.patch) }),
    delete: async (service, payload) => ({ removed: service.remove(payload.id) }),
    connect: async (service, payload) => ({ connection: await service.connect(payload.id) }),
    disconnect: async (service, payload) => ({ connection: service.disconnect(payload.id) }),
    forgetHostKey: async (service, payload) => ({ connection: service.forgetHostKey(payload.id) }),
  };
}

module.exports = SshSetupActions;
