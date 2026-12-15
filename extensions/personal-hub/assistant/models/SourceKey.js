class SourceKey {
  static CHANNEL = 'channel';
  static SENDER = 'sender';
  static SEPARATOR = '|';

  static forConversation(app, conversation) {
    return SourceKey._key(app, SourceKey.CHANNEL, conversation);
  }

  static forSender(app, handle) {
    return SourceKey._key(app, SourceKey.SENDER, handle);
  }

  static parse(key) {
    const parts = String(key || '').split(SourceKey.SEPARATOR);
    if (parts.length < 3 || ![SourceKey.CHANNEL, SourceKey.SENDER].includes(parts[1])) return null;
    return { app: parts[0], scope: parts[1], name: parts.slice(2).join(SourceKey.SEPARATOR) };
  }

  static _key(app, scope, name) {
    const cleanApp = String(app || '').trim().toLowerCase();
    const cleanName = String(name || '').trim().toLowerCase();
    if (!cleanApp || !cleanName) throw new Error('SourceKey needs an app and a name');
    return [cleanApp, scope, cleanName].join(SourceKey.SEPARATOR);
  }
}

module.exports = SourceKey;
