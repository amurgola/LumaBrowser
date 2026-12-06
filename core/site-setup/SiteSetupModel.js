const ChatModelRef = require('../llm-server/chat/router/ChatModelRef');

class SiteSetupModel {
  constructor({ getRouter }) {
    this._getRouter = getRouter;
  }

  current() {
    const listing = this._listing();
    const ref = listing && listing.defaultRef;
    if (!ref) return null;
    const row = (listing.models || []).find((model) => model && model.ref === ref) || null;
    return { ref, label: SiteSetupModel._label(row, ref), remote: SiteSetupModel._isRemote(row, ref) };
  }

  _listing() {
    try {
      const router = this._getRouter();
      return router && typeof router.listModels === 'function' ? router.listModels() : null;
    } catch (_) {
      return null;
    }
  }

  static _label(row, ref) {
    return (row && (row.displayName || row.label)) || ref;
  }

  static _isRemote(row, ref) {
    if (row && (row.isLocal || row.isHelper)) return false;
    return !(ChatModelRef.isLocal(ref) || ChatModelRef.isHelper(ref));
  }
}

module.exports = SiteSetupModel;
