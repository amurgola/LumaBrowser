class BuilderToolSpecs {
  static LIST = 'list_site_extensions';
  static SAVE = 'save_site_extension';
  static SET_ENABLED = 'set_site_extension_enabled';
  static DELETE = 'delete_site_extension';

  static NAMES = Object.freeze([BuilderToolSpecs.LIST, BuilderToolSpecs.SAVE, BuilderToolSpecs.SET_ENABLED, BuilderToolSpecs.DELETE]);

  static all() {
    return [BuilderToolSpecs.list(), BuilderToolSpecs.save(), BuilderToolSpecs.setEnabled(), BuilderToolSpecs.remove()];
  }

  static list() {
    return {
      name: BuilderToolSpecs.LIST,
      description: 'List this site\'s site extensions in full: id, name, description, enabled, css, js and the last error a page reported.',
      inputSchema: { type: 'object', properties: {} },
    };
  }

  static save() {
    return {
      name: BuilderToolSpecs.SAVE,
      mutating: true,
      sandboxed: true,
      description: 'Create a site extension for this site, or replace one (pass its id). It is switched on and applied to the tab at once; the tab is reloaded when JavaScript that already ran has to be replaced. Answers whether it runs on the page the tab shows and the error the page reported, if any. Always pass the complete css and js: what you leave out is removed.',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The site extension to replace; omit to create a new one' },
          name: { type: 'string', description: 'A short name the user will recognise, e.g. "Hide newsletter banner"' },
          description: { type: 'string', description: 'One sentence saying what it changes' },
          css: { type: 'string', description: 'CSS added to every page of the site. Use it to hide or restyle; end hiding rules with !important' },
          js: { type: 'string', description: 'JavaScript run once per page load after the DOM is ready, as the body of an async function. Omit when CSS is enough' },
        },
        required: ['name'],
      },
    };
  }

  static setEnabled() {
    return {
      name: BuilderToolSpecs.SET_ENABLED,
      mutating: true,
      sandboxed: true,
      description: 'Switch one of this site\'s site extensions on or off without deleting it.',
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string' }, enabled: { type: 'boolean' } },
        required: ['id', 'enabled'],
      },
    };
  }

  static remove() {
    return {
      name: BuilderToolSpecs.DELETE,
      mutating: true,
      sandboxed: true,
      description: 'Delete one of this site\'s site extensions for good. Only when the user asks for it.',
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string' } },
        required: ['id'],
      },
    };
  }
}

module.exports = BuilderToolSpecs;
