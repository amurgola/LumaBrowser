class FilesPageBridge {
  static CALLS = Object.freeze({
    start: 'core.files.start',
    list: 'core.files.list',
    find: 'core.files.find',
    preview: 'core.files.preview',
    open: 'core.files.open',
    reveal: 'core.files.reveal',
    copyPath: 'core.files.copyPath',
    createFolder: 'core.files.createFolder',
    rename: 'core.files.rename',
    trash: 'core.files.trash',
    openTerminal: 'core.files.openTerminal',
    setView: 'core.files.setView',
  });

  static install(contextBridge, ipcRenderer, win) {
    if (!contextBridge || !win || !win.location) return false;
    if (win.location.protocol !== 'luma:' || win.location.hostname !== 'files') return false;
    const api = { onEvent: (listener) => { ipcRenderer.on('core.files.event', (_event, payload) => listener(payload)); } };
    for (const [name, channel] of Object.entries(FilesPageBridge.CALLS)) api[name] = (payload) => ipcRenderer.invoke(channel, payload);
    contextBridge.exposeInMainWorld('lumaFiles', api);
    return true;
  }
}

module.exports = FilesPageBridge;
