import SshConnectionsTab from './ui/SshConnectionsTab.js';

if (!window.LumaSetupExt) {
  console.error('[ssh] LumaSetupExt not present');
} else {
  window.LumaSetupExt.registerTab({ id: 'ssh', label: 'SSH', mount: (el, api) => new SshConnectionsTab(el, api).mount() });
}
