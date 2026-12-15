(function () {
  'use strict';

  const EXTENSION_ID = 'notes';

  function activate(context) {
    const ipc = context.ipcBridge;
    context.slotManager.register('toolbar-button', EXTENSION_ID, '', {
      label: 'Notes',
      tooltip: 'Open Notes',
      icon: 'notebook',
      onClick: () => {
        ipc.invoke(`ext.${EXTENSION_ID}.open`).catch((error) => console.warn('[notes] open failed:', error));
      },
    });
  }

  window.__ext_notes = { activate, deactivate: () => {} };
})();
