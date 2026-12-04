const path = require('path');
const ChatModelRef = require('./ChatModelRef');

class TitleModelChoice {
  constructor({ llmServerService, helperRef = () => null }) {
    this._service = llmServerService;
    this._helperRef = helperRef;
  }

  pick(conversation) {
    const helper = this._readyHelper();
    if (helper) return helper;
    const ref = conversation && conversation.modelRef;
    if (!ref) return null;
    return this._isWarm(this._baseRef(ref)) ? ref : null;
  }

  _readyHelper() {
    try { return this._helperRef() || null; } catch (_) { return null; }
  }

  _baseRef(ref) {
    const settings = this._service && this._service.modelSettings;
    try {
      return settings && ChatModelRef.isProfile(ref) ? settings.baseRef(ref) : ref;
    } catch (_) {
      return null;
    }
  }

  _isWarm(ref) {
    if (!ref || ChatModelRef.isProfile(ref) || ChatModelRef.isHelper(ref)) return false;
    if (!ChatModelRef.isLocal(ref)) return true;
    const server = this._service && this._service.runtimeServer;
    if (!server || typeof server.getStatus !== 'function') return false;
    const status = server.getStatus() || {};
    if (status.state !== 'ready' || server.dirty || status.dirty) return false;
    return this._servesModel(ChatModelRef.localName(ref));
  }

  _servesModel(want) {
    try {
      const loaded = this._service.getDefaults && this._service.getDefaults().modelPath;
      return !!loaded && (!want || path.basename(loaded, path.extname(loaded)) === want);
    } catch (_) {
      return false;
    }
  }
}

module.exports = TitleModelChoice;
