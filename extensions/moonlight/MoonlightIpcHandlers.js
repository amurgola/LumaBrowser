class MoonlightIpcHandlers {
  static register(ipc, { control, hosts }) {
    const answer = (work) => async (event, ...args) => {
      try {
        return { success: true, data: await work(...args) };
      } catch (error) {
        return { success: false, error: error.message };
      }
    };
    ipc.handle('overview', answer((options) => control.overview(options || {})));
    ipc.handle('install', answer(() => control.install()));
    ipc.handle('saveSettings', answer((patch) => control.saveSettings(patch)));
    ipc.handle('addHost', answer((address) => hosts.add(address)));
    ipc.handle('removeHost', answer((hostId) => control.removeHost(Number(hostId))));
    ipc.handle('pair', answer((hostId) => hosts.pair(Number(hostId))));
    ipc.handle('wake', answer((hostId) => hosts.wake(Number(hostId))));
    ipc.handle('open', answer((hostId, appId) => control.openHost(Number(hostId), appId)));
    ipc.handle('openPinPage', answer((hostId) => control.openPinPage(Number(hostId))));
  }
}

module.exports = MoonlightIpcHandlers;
