class WritingFeature {
  static ID = 'text-editor.writing';
  static SOURCE = 'document';

  constructor(writing) {
    this._writing = writing;
  }

  contract() {
    return {
      id: WritingFeature.ID,
      label: 'Writing assistant',
      enrichContext: (context, args) => this._writing.enrich(context, args),
      lookups: (context, text) => (context.documentId ? this._writing.lookups(context.documentId, text) : null),
      selectionActions: (context) => this._writing.selectionActions(context),
      mentions: {
        search: (query, context) => (context.documentId ? this._writing.mentionItems(context.documentId, query) : []),
        context: (item, context) => this._mentionContext(item, context),
      },
    };
  }

  _mentionContext(item, context) {
    if (item.source !== WritingFeature.SOURCE || !context.documentId) return '';
    return this._writing.mentionContext(String(context.documentId), String(item.id || ''));
  }
}

module.exports = WritingFeature;
