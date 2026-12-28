const ContributionRegistry = require('../../shared/registry/ContributionRegistry');

class PageMenuRegistry extends ContributionRegistry {
  static ERROR_PREFIX = 'registerPageMenu';
  static ENTRY_NOUN = 'contribution';

  itemsFor(context) {
    return Array.from(this._entries.values()).flatMap((entry) => PageMenuRegistry._itemsOf(entry, context));
  }

  _validate(contribution) {
    if (typeof contribution.items !== 'function') throw new Error(`${PageMenuRegistry.ERROR_PREFIX}: contribution.items(context) is required`);
  }

  static _itemsOf(entry, context) {
    try {
      const made = entry.items(context);
      return Array.isArray(made) ? made.filter(PageMenuRegistry._isItem).map(PageMenuRegistry._plain) : [];
    } catch (err) {
      console.warn(`[ContextMenu] page menu contribution "${entry.id}" failed:`, err && err.message);
      return [];
    }
  }

  static _isItem(item) {
    return !!(item && String(item.label || '').trim() && typeof item.click === 'function');
  }

  static _plain(item) {
    return { label: String(item.label).trim(), enabled: item.enabled !== false, click: () => PageMenuRegistry._run(item) };
  }

  static _run(item) {
    try {
      Promise.resolve(item.click()).catch((err) => console.warn('[ContextMenu] page menu item failed:', err && err.message));
    } catch (err) {
      console.warn('[ContextMenu] page menu item failed:', err && err.message);
    }
  }

  static shared = new PageMenuRegistry();
}

module.exports = PageMenuRegistry;
