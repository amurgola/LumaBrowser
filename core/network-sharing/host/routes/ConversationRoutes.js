const ConversationEventStream = require('../conversations/ConversationEventStream');

class ConversationRoutes {
  static NOT_SHARED = 'Conversations are not shared with this client.';
  static UNAVAILABLE = 'Conversations are not available on this host.';

  constructor(service, auth) {
    this._service = service;
    this._auth = auth;
  }

  mount(router) {
    const shared = [this._auth.requireShareFlag(ConversationEventStream.FLAG, ConversationRoutes.NOT_SHARED), (req, res, next) => this._requireBackend(req, res, next)];
    router.post('/conversations/invoke', this._auth.requireToken, ...shared, async (req, res) => res.json(await this._backend().invoke(String((req.body || {}).method || ''), (req.body || {}).args)));
    router.get('/conversations/events', this._auth.requireBrowserCredential(), ...shared, (req, res) => new ConversationEventStream(this._service, this._backend(), this._service.conversationTurns).run(req, res));
    router.get('/conversations/:id/live', this._auth.requireToken, ...shared, (req, res) => this._follow(req, res));
  }

  _follow(req, res) {
    const id = String(req.params.id || '');
    const turn = this._backend().isVisible(id) ? this._service.conversationTurns.get(id) : null;
    if (!turn || !turn.attach(res)) return res.status(204).end();
    return undefined;
  }

  _backend() {
    return this._service.getConversationBackend();
  }

  _requireBackend(req, res, next) {
    if (!this._backend()) return res.status(503).json({ error: ConversationRoutes.UNAVAILABLE });
    return next();
  }
}

module.exports = ConversationRoutes;
