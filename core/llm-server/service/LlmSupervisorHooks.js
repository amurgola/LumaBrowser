class LlmSupervisorHooks {
  static SERVER_ID = 'llm';
  static WATCHDOG_STOP_STATES = Object.freeze(['idle', 'error', 'stopping']);
  static RELEASE_PEER_STATES = Object.freeze(['idle', 'error']);

  static wire({ runtimeServer, vramCoordinator, releasePeers, vramWatchdog, runningCaps, residentVram = null }) {
    vramCoordinator.releaseOnIdle(runtimeServer, LlmSupervisorHooks.SERVER_ID);
    vramCoordinator.markResidentOnReady(runtimeServer, LlmSupervisorHooks.SERVER_ID);
    runtimeServer.on('state-change', (e) => LlmSupervisorHooks._releasePeers(e, releasePeers));
    runtimeServer.on('state-change', (e) => LlmSupervisorHooks._followWithWatchdog(e, vramWatchdog));
    runtimeServer.on('state-change', (e) => LlmSupervisorHooks._rememberCaps(e, runningCaps));
    if (residentVram) runtimeServer.on('state-change', (e) => LlmSupervisorHooks._measureResidentVram(e, residentVram));
    LlmSupervisorHooks._recordForRecovery(runtimeServer, vramCoordinator);
  }

  static _recordForRecovery(runtimeServer, vramCoordinator) {
    if (typeof runtimeServer.enableRecovery !== 'function') return;
    runtimeServer.enableRecovery({
      key: LlmSupervisorHooks.SERVER_ID,
      snapshot: () => vramCoordinator.claimOf(LlmSupervisorHooks.SERVER_ID),
      restore: (claim) => vramCoordinator.restoreClaim(LlmSupervisorHooks.SERVER_ID, claim),
    });
  }

  static _measureResidentVram(e, residentVram) {
    if (!e) return;
    if (e.state === 'starting') residentVram.noteLoadStarting();
    else if (e.state === 'ready') residentVram.noteReady();
    else if (LlmSupervisorHooks.RELEASE_PEER_STATES.includes(e.state)) residentVram.clear();
  }

  static _releasePeers(e, releasePeers) {
    if (!e || !LlmSupervisorHooks.RELEASE_PEER_STATES.includes(e.state)) return;
    Promise.resolve().then(releasePeers).catch(() => {});
  }

  static _followWithWatchdog(e, vramWatchdog) {
    if (!e) return;
    if (e.state === 'ready') vramWatchdog.start();
    else if (LlmSupervisorHooks.WATCHDOG_STOP_STATES.includes(e.state)) vramWatchdog.stop();
  }

  static _rememberCaps(e, runningCaps) {
    if (e && e.state === 'ready') runningCaps.rememberRunning();
  }
}

module.exports = LlmSupervisorHooks;
