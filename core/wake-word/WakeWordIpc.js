const { ipcMain } = require('electron');

class WakeWordIpc {
  static register({ service, overlay, mainWindow }) {
    const own = (fn) => (e, ...args) => (overlay.isOwnSender(e) ? fn(...args) : undefined);
    WakeWordIpc._registerListenerChannels(service, overlay, own);
    WakeWordIpc._registerSettingsChannels(service);
    WakeWordIpc._relayEvents(service, overlay, mainWindow);
  }

  static _registerListenerChannels(service, overlay, own) {
    ipcMain.handle('wake-word:listen', own(() => service.listen()));
    ipcMain.on('wake-word:pause', own(() => service.pause()));
    ipcMain.on('wake-word:microphone-failed', own((reason) => service.microphoneFailed(reason)));
    ipcMain.on('wake-word:audio', own((audio) => service.hear(audio && audio.samples, audio && audio.sampleRate)));
    ipcMain.handle('wake-word:abort', own(() => service.abort()));
    ipcMain.handle('wake-word:judge', own((args) => service.judge(args || {})));
    ipcMain.handle('wake-word:send', own((args) => WakeWordIpc._send(service, overlay, args || {})));
  }

  static _registerSettingsChannels(service) {
    ipcMain.handle('wake-word:get-state', () => service.freshState());
    ipcMain.handle('wake-word:set-enabled', (_e, on) => service.setEnabled(Boolean(on)));
    ipcMain.handle('wake-word:set-always-on', (_e, on) => service.setAlwaysOn(Boolean(on)));
  }

  static _relayEvents(service, overlay, mainWindow) {
    service.on('state', (state) => {
      overlay.sendToPanel('wake-word:state', state);
      WakeWordIpc._sendToShell(mainWindow, 'wake-word:state', state);
    });
    service.on('wake', (wake) => overlay.sendToPanel('wake-word:detected', wake));
  }

  static async _send(service, overlay, { requestId, conversationId, text }) {
    const send = (type, payload) => overlay.sendToPanel('wake-word:chat-event', { requestId, type, payload });
    try {
      return await service.send({ conversationId: conversationId || null, text, send });
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      send('error', { message });
      return { success: false, error: message };
    }
  }

  static _sendToShell(mainWindow, channel, payload) {
    try {
      const wc = mainWindow && mainWindow.webContents;
      if (wc && !wc.isDestroyed()) wc.send(channel, payload);
    } catch (_) {}
  }
}

module.exports = WakeWordIpc;
