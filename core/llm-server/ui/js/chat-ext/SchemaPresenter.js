import SchemaCard from './SchemaCard.js';

export default class SchemaPresenter {
  openModal(schema, opts = {}) {
    return new Promise((resolve) => {
      const host = document.createElement('div');
      document.body.appendChild(host);
      let card = null;
      const close = (value) => { card.unmount(); host.remove(); resolve(value); };
      card = new SchemaCard(schema, opts, close).mount(host);
    });
  }

  openInline(schema, opts = {}) {
    if (!opts.host) return this.openModal(schema, opts);
    return new Promise((resolve) => {
      let card = null;
      const close = (value) => { card.unmount(); resolve(value); };
      card = new SchemaCard(schema, opts, close, { inline: true }).mount(opts.host);
    });
  }
}
