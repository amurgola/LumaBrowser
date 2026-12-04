const electron = require('electron');
const ConversationChangeRelay = require('./ConversationChangeRelay');

class LlmServerBroadcast {
  static SERVER_EVENT_CHANNEL = 'core.llmServer.serverEvent';
  static ARTIFACT_DATA_CHANNEL = 'core.llmServer.artifactData.changed';
  static CONVERSATION_JOBS_CHANNEL = 'core.llmServer.convJobs.event';
  static CONVERSATIONS_CHANGED_CHANNEL = 'core.llmServer.conv.changed';

  static wire(runtimeServer) {
    runtimeServer.on('state-change', (e) => LlmServerBroadcast.toAll(LlmServerBroadcast.SERVER_EVENT_CHANNEL, { type: 'state-change', payload: e }));
    runtimeServer.on('log', (e) => LlmServerBroadcast.toAll(LlmServerBroadcast.SERVER_EVENT_CHANNEL, { type: 'log', payload: e }));
  }

  static relayDefaults(llmServerService) {
    if (!llmServerService || typeof llmServerService.onDefaultsChanged !== 'function') return;
    llmServerService.onDefaultsChanged((defaults) =>
      LlmServerBroadcast.toAll(LlmServerBroadcast.SERVER_EVENT_CHANNEL, { type: 'defaults-changed', payload: { defaults } }));
  }

  static relayArtifactData(artifactDataStore) {
    artifactDataStore.on('change', ({ rootId, rev, keys }) =>
      LlmServerBroadcast.toAll(LlmServerBroadcast.ARTIFACT_DATA_CHANNEL, { rootId, rev, keys }));
  }

  static relayModes(modeRegistry) {
    modeRegistry.onChange(() =>
      LlmServerBroadcast.toAll(LlmServerBroadcast.SERVER_EVENT_CHANNEL, { type: 'modes-changed', payload: {} }));
  }

  static relayConversationJobs(jobs) {
    jobs.onEvent((type, payload) => LlmServerBroadcast.toAll(LlmServerBroadcast.CONVERSATION_JOBS_CHANNEL, { type, payload }));
  }

  static relayConversationChanges(chatStore) {
    const relay = new ConversationChangeRelay({ send: (payload) => LlmServerBroadcast.toAll(LlmServerBroadcast.CONVERSATIONS_CHANGED_CHANNEL, payload) });
    return relay.watch(chatStore);
  }

  static conversationJobPosted(payload) {
    LlmServerBroadcast.toAll(LlmServerBroadcast.CONVERSATION_JOBS_CHANNEL, { type: 'posted', payload });
  }

  static hostTurnStarting(payload) {
    LlmServerBroadcast.toAll(LlmServerBroadcast.CONVERSATION_JOBS_CHANNEL, { type: 'turn', payload });
  }

  static backgroundTaskShown(payload) {
    LlmServerBroadcast.toAll(LlmServerBroadcast.CONVERSATION_JOBS_CHANNEL, { type: 'shown', payload });
  }

  static toAll(channel, message) {
    for (const wc of LlmServerBroadcast._allWebContents()) {
      try {
        if (!wc.isDestroyed()) wc.send(channel, message);
      } catch (_) {}
    }
  }

  static _allWebContents() {
    const webContents = electron && electron.webContents;
    return webContents && typeof webContents.getAllWebContents === 'function' ? webContents.getAllWebContents() : [];
  }
}

module.exports = LlmServerBroadcast;
