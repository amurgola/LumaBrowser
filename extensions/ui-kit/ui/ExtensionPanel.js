import ShellHooks from '../../../core/shell/ui/settings/ShellHooks.js';

export default class ExtensionPanel {
  static open(extensionId, panel) {
    ShellHooks.hideSettingsModal();
    const button = document.querySelector(`.toolbar-btn[data-extension-id="${extensionId}"]`);
    if (button && !(panel && !panel.classList.contains('ext-hidden'))) button.click();
  }
}
