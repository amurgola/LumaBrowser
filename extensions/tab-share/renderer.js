import TabShareRenderer from './ui/TabShareRenderer.js';

const instance = new TabShareRenderer();

window.__ext_tab_share = {
  activate: (context) => instance.activate(context),
  deactivate: () => instance.deactivate(),
  _instance: instance,
};
