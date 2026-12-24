const PreloadSection = require('./PreloadSection');

class CodeSurfaceApi extends PreloadSection {
  static build(ipcRenderer) {
    return {
      codeSurface: {
        setEditorKeys: (on) => ipcRenderer.send('tab-view:editor-keys', on),
        preview: CodeSurfaceApi._preview(ipcRenderer),
      },
    };
  }

  static _preview(ipcRenderer) {
    return {
      open: (args) => ipcRenderer.invoke('core.codePreview.open', args || {}),
      reload: () => ipcRenderer.invoke('core.codePreview.reload'),
      close: () => ipcRenderer.invoke('core.codePreview.close'),
      toggleDevTools: () => ipcRenderer.invoke('core.codePreview.toggleDevTools'),
      rect: (rect) => ipcRenderer.send('code-preview:rect', rect),
      focus: () => ipcRenderer.send('code-preview:focus'),
      onEvent: PreloadSection.subscribe(ipcRenderer, 'code-preview:event'),
    };
  }
}

module.exports = CodeSurfaceApi;
