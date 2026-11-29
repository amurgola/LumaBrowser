const DashboardEventStream = require('../dashboard/DashboardEventStream');

class DashboardRoutes {
  static NOT_SHARED = 'The Dashboard is not shared with this client.';
  static UNAVAILABLE = 'The Dashboard is not available on this host.';

  constructor(service, auth) {
    this._service = service;
    this._auth = auth;
  }

  mount(router) {
    const shared = [this._auth.requireShareFlag(DashboardEventStream.FLAG, DashboardRoutes.NOT_SHARED), (req, res, next) => this._requireBackend(req, res, next)];
    router.post('/dashboard/invoke', this._auth.requireToken, ...shared, async (req, res) => res.json(await this._backend().invoke(String((req.body || {}).channel || ''), (req.body || {}).args)));
    router.get('/dashboard/events', this._auth.requireBrowserCredential(), ...shared, (req, res) => new DashboardEventStream(this._service, this._backend()).run(req, res));
  }

  _backend() {
    return this._service.getDashboardBackend();
  }

  _requireBackend(req, res, next) {
    if (!this._backend()) return res.status(503).json({ error: DashboardRoutes.UNAVAILABLE });
    return next();
  }
}

module.exports = DashboardRoutes;
