class ShutdownSequence {
  static CLEAR_DEADLINE_MS = 4000;

  constructor(ctx, { log = console } = {}) {
    this._ctx = ctx;
    this._s = ctx.services;
    this._log = log;
  }

  async run() {
    this._log.log('Cleaning up before exit...');
    const clearBy = Date.now() + ShutdownSequence.CLEAR_DEADLINE_MS;
    this._stopBackgroundWork();
    await this._s.extensionManager.deactivate();
    await this._storeSecrets();
    if (this._s.networkInterceptor) this._s.networkInterceptor.detachAll();
    await this._stopModelServers();
    await this._stopNetworkSurfaces();
    await this._warnOnFailure('clear on exit', () => this._clearBrowsingData(clearBy));
  }

  _stopBackgroundWork() {
    const s = this._s;
    for (const stop of [
      () => s.artifactTaskScheduler.stop(),
      () => s.scheduledTaskScheduler.stop(),
      () => s.triggerRunner.stop(),
      () => s.fileWatchManager.stopAll(),
      () => s.pageChangeSource.stop(),
      () => s.notificationSource.stop(),
      () => s.webPushService.dispose(),
    ]) {
      try { stop(); } catch (_) {}
    }
  }

  async _storeSecrets() {
    const s = this._s;
    await ShutdownSequence._quietly(() => s.vaultService.store.idle());
    await ShutdownSequence._quietly(() => s.triggerSecrets.idle());
    await ShutdownSequence._quietly(() => s.webPushService.idle());
  }

  async _stopModelServers() {
    const s = this._s;
    await this._warnOnFailure('llmServerService.shutdown', () => s.llmServerService.shutdown());
    await this._warnOnFailure('imageServerService.shutdown', () => s.imageServerService.shutdown());
    await ShutdownSequence._quietly(() => s.imageServerService.ramPin.stop());
    await this._warnOnFailure('musicServerService.shutdown', () => s.musicServerService.shutdown());
    await ShutdownSequence._quietly(() => s.whisperServerService.stop());
    await ShutdownSequence._quietly(() => s.ttsServerService.stop());
    await ShutdownSequence._quietly(() => s.groundingServerService.shutdown());
    await ShutdownSequence._quietly(() => global.__lumaDesktop && global.__lumaDesktop.shutdown());
    await ShutdownSequence._quietly(() => s.terminalService.shutdown());
  }

  async _stopNetworkSurfaces() {
    const s = this._s;
    await ShutdownSequence._quietly(() => s.sharingHostService.shutdown());
    await ShutdownSequence._quietly(() => s.sharingClientService.shutdown());
    await ShutdownSequence._quietly(() => s.localApiServer.stop());
    await s.restGateway.stop();
  }

  async _clearBrowsingData(clearBy) {
    const { clearOnExit } = this._s;
    const limitMs = clearBy - Date.now();
    if (limitMs <= 0 || !clearOnExit.isOwed()) return;
    if (this._ctx.tabViewManager) this._ctx.tabViewManager.destroyAll();
    await clearOnExit.clearAtQuit(limitMs);
  }

  async _warnOnFailure(label, step) {
    try {
      await step();
    } catch (err) {
      this._log.warn(`${label} failed:`, err && err.message);
    }
  }

  static async _quietly(step) {
    try { await step(); } catch (_) {}
  }
}

module.exports = ShutdownSequence;
