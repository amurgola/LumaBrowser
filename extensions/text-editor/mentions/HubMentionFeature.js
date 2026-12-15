const HubMentionCatalog = require('./HubMentionCatalog');
const HubMentionContext = require('./HubMentionContext');

const MAX_RESULTS = 8;

class HubMentionFeature {
  static ID = 'text-editor.hub-mentions';
  static SOURCE = 'hub';

  constructor({ hub, now }) {
    this._hub = hub;
    this._catalog = new HubMentionCatalog({ hub, now });
  }

  contract() {
    return {
      id: HubMentionFeature.ID,
      label: 'Hub mentions',
      mentions: {
        search: (query) => (this._hub() ? this._catalog.search(query, MAX_RESULTS) : []),
        context: (item) => this._context(item),
      },
    };
  }

  _context(item) {
    if (item.source !== HubMentionFeature.SOURCE) return '';
    return HubMentionContext.build(this._hub(), String(item.kind || ''), String(item.id || ''));
  }
}

module.exports = HubMentionFeature;
