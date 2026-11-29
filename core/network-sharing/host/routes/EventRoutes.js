const SharingEventStream = require('../events/SharingEventStream');

class EventRoutes {
  constructor(service, auth) {
    this._service = service;
    this._auth = auth;
  }

  mount(router) {
    router.get('/events', this._auth.requireBrowserCredential(), (req, res) => new SharingEventStream(this._service).run(req, res));
  }
}

module.exports = EventRoutes;
