(function () {
  'use strict';

  const EXTENSION_ID = 'text-editor';

  function activate(context) {
    const ipc = context.ipcBridge;
    context.slotManager.register('toolbar-button', EXTENSION_ID, '', {
      label: 'Text Editor',
      tooltip: 'Open the Text Editor',
      icon: 'pen',
      onClick: () => {
        ipc.invoke(`ext.${EXTENSION_ID}.open`).catch((error) => console.warn('[text-editor] open failed:', error));
      },
    });
  }

  window.__ext_text_editor = { activate, deactivate: () => {} };
})();
