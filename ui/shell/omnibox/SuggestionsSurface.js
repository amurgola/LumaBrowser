export default class SuggestionsSurface {
  static TAGS = { tab: 'Switch to this tab', bookmark: 'Bookmark' };

  static build({ items, active, query, engineName, favicons }) {
    const rows = items.map((item, index) => ({
      key: `${index}-${item.kind}-${item.url || item.query || ''}`,
      action: 'commit',
      index,
      active: index === active,
      ...SuggestionsSurface._row(item, query, engineName, favicons),
    }));
    return { kind: 'suggestions', key: 'suggestions', rows };
  }

  static _row(item, query, engineName, favicons) {
    if (item.kind === 'search') return { kind: 'search', engine: String(engineName || ''), query: String(query || '') };
    if (item.kind === 'navigate') return { kind: 'navigate', url: String(item.url || '') };
    return {
      kind: 'page',
      title: String(item.title || item.url || ''),
      url: String(item.url || ''),
      tag: SuggestionsSurface.TAGS[item.kind] || '',
      ...favicons.rowIcon(item.url, item.title),
    };
  }
}
