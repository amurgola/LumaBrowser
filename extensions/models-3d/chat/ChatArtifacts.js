const ExtensionGlobals = require('../../../core/shell/extensions/ExtensionGlobals');

class ChatArtifacts {
  static store(globals = ExtensionGlobals) {
    const router = globals.chatRouter();
    const deps = router && typeof router.getAgentDeps === 'function' ? router.getAgentDeps() : null;
    const store = deps && deps.artifactStore;
    return store && typeof store.create === 'function' ? store : null;
  }
}

module.exports = ChatArtifacts;
