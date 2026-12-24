const PreloadSection = require('./PreloadSection');

class DownloadsApi extends PreloadSection {
  static build(ipcRenderer) {
    return {
      downloads: {
        list: () => ipcRenderer.invoke('core.downloads.list'),
        cancel: (id) => ipcRenderer.invoke('core.downloads.cancel', id),
        pause: (id) => ipcRenderer.invoke('core.downloads.pause', id),
        resume: (id) => ipcRenderer.invoke('core.downloads.resume', id),
        show: (id) => ipcRenderer.invoke('core.downloads.show', id),
        onEvent: PreloadSection.subscribe(ipcRenderer, 'core.downloads.event'),
      },
    };
  }
}

module.exports = DownloadsApi;
