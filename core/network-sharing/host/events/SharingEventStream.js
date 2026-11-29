const CredentialSseStream = require('./CredentialSseStream');
const SharingEventAudience = require('./SharingEventAudience');

class SharingEventStream extends CredentialSseStream {
  static EVENT_TYPE = 'luma';
  static LAST_ID_HEADER = 'last-event-id';
  static LAST_ID_QUERY = 'lastEventId';
  static REFUSED = 'Notifications are not shared with this client.';

  _flag() {
    return SharingEventAudience.FLAG;
  }

  _refusal() {
    return SharingEventStream.REFUSED;
  }

  _replay() {
    const lastId = this._req.headers[SharingEventStream.LAST_ID_HEADER] || (this._req.query && this._req.query[SharingEventStream.LAST_ID_QUERY]);
    for (const event of this._service.events.since(lastId)) this._send(event);
  }

  _follow() {
    return this._service.events.subscribe((event) => this._send(event));
  }

  _send(event) {
    this._sendGated(({ credential, flags }) => {
      if (!SharingEventAudience.canSee(event, credential, flags)) return;
      this._channel.eventWithId(event.id, SharingEventStream.EVENT_TYPE, SharingEventAudience.viewFor(event, flags));
    });
  }
}

module.exports = SharingEventStream;
