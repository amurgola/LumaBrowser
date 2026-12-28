import SiteExtensionsRenderer from './ui/SiteExtensionsRenderer.js';

const renderer = new SiteExtensionsRenderer();

window.__ext_site_extensions = {
  activate: (context) => renderer.activate(context),
  deactivate: () => renderer.deactivate(),
};
