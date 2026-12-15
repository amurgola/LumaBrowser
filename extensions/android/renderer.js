import AndroidSettingsTab from './ui/settings/AndroidSettingsTab.js';

const tab = new AndroidSettingsTab();

window.__ext_android = {
  activate: (context) => tab.activate(context),
  deactivate: () => tab.deactivate(),
};
