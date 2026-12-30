const PreloadSection = require('./PreloadSection');

class KnowledgeApi extends PreloadSection {
  static build(ipcRenderer, webUtils) {
    return {
      knowledge: {
        list: () => ipcRenderer.invoke('core.rag.list', {}),
        addFiles: () => ipcRenderer.invoke('core.rag.pickAndIngest'),
        addFolder: () => ipcRenderer.invoke('core.rag.pickFolderAndIngest'),
        addDropped: (files) => KnowledgeApi._addDropped(ipcRenderer, webUtils, files),
        addText: (entry) => ipcRenderer.invoke('core.rag.addText', entry || {}),
        remove: (id) => ipcRenderer.invoke('core.rag.remove', { id }),
      },
      memory: {
        list: () => ipcRenderer.invoke('core.memory.list'),
        add: (text) => ipcRenderer.invoke('core.memory.add', { text }),
        update: (id, text) => ipcRenderer.invoke('core.memory.update', { id, text }),
        remove: (id) => ipcRenderer.invoke('core.memory.remove', { id }),
        clear: () => ipcRenderer.invoke('core.memory.clear'),
      },
    };
  }

  static _addDropped(ipcRenderer, webUtils, files) {
    const paths = [];
    for (const file of Array.from(files || [])) {
      try { const filePath = webUtils.getPathForFile(file); if (filePath) paths.push(filePath); } catch (_) {}
    }
    if (!paths.length) return Promise.resolve({ success: true, results: [] });
    return ipcRenderer.invoke('core.rag.ingest', { paths });
  }
}

module.exports = KnowledgeApi;
