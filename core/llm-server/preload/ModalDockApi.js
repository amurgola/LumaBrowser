const PreloadSection = require('./PreloadSection');

class ModalDockApi extends PreloadSection {
  static build(ipcRenderer) {
    return {
      modalDock: {
        set: (entries) => ipcRenderer.invoke('core.modalDock.set', entries),
        onAction: PreloadSection.subscribe(ipcRenderer, 'core.modalDock.action'),
      },
    };
  }
}

module.exports = ModalDockApi;
