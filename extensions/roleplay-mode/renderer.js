import RoleplaySettingsTab from './ui/RoleplaySettingsTab.js';

const tab = new RoleplaySettingsTab();

window.__ext_roleplay_mode = {
  activate: (context) => tab.activate(context),
};
