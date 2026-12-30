import MoonlightSettingsTab from './ui/settings/MoonlightSettingsTab.js';

const tab = new MoonlightSettingsTab();

window.__ext_moonlight = {
  activate: (context) => tab.activate(context),
  deactivate: () => tab.deactivate(),
};
