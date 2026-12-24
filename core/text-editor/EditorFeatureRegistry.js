const ContributionRegistry = require('../shared/registry/ContributionRegistry');

const MAX_MENTION_ITEMS = 8;
const MAX_SELECTION_ACTIONS = 6;
const ACTION_ID_SEPARATOR = '/';

class EditorFeatureRegistry extends ContributionRegistry {
  static ERROR_PREFIX = 'registerEditorFeature';
  static ENTRY_NOUN = 'feature';
  static MAX_MENTION_ITEMS = MAX_MENTION_ITEMS;
  static MAX_SELECTION_ACTIONS = MAX_SELECTION_ACTIONS;

  enrich(context, args) {
    let enriched = context;
    for (const feature of this._having('enrichContext')) {
      try { enriched = feature.enrichContext(enriched, args) || enriched; } catch (_) {}
    }
    return enriched;
  }

  lookups(context, text) {
    for (const feature of this._having('lookups')) {
      try {
        const found = feature.lookups(context, text);
        if (found) return found;
      } catch (_) {}
    }
    return null;
  }

  selectionActions(context) {
    const actions = [];
    for (const feature of this._having('selectionActions')) {
      let added = [];
      try { added = feature.selectionActions(context) || []; } catch (_) {}
      for (const action of added) {
        const complete = EditorFeatureRegistry._actionOf(feature.id, action);
        if (complete) actions.push(complete);
      }
    }
    return actions.slice(0, MAX_SELECTION_ACTIONS);
  }

  selectionAction(context, id) {
    return this.selectionActions(context).find((action) => action.id === id) || null;
  }

  hasMentions() {
    return this._having('mentions').length > 0;
  }

  async searchMentions(query, context) {
    const items = [];
    for (const feature of this._having('mentions')) {
      try { items.push(...((await feature.mentions.search(String(query || ''), context)) || [])); } catch (_) {}
    }
    return { items: items.slice(0, MAX_MENTION_ITEMS), available: this.hasMentions() };
  }

  async mentionContext(item, context) {
    for (const feature of this._having('mentions')) {
      try {
        const text = await feature.mentions.context(item || {}, context);
        if (text) return { text: String(text) };
      } catch (_) {}
    }
    return { text: '' };
  }

  _validate(feature) {
    const prefix = EditorFeatureRegistry.ERROR_PREFIX;
    for (const name of ['enrichContext', 'lookups', 'selectionActions']) {
      if (feature[name] != null && typeof feature[name] !== 'function') throw new Error(`${prefix}: feature.${name} must be a function`);
    }
    const mentions = feature.mentions;
    if (mentions != null && (typeof mentions.search !== 'function' || typeof mentions.context !== 'function')) {
      throw new Error(`${prefix}: feature.mentions needs search(query, context) and context(item, context)`);
    }
    if (!feature.enrichContext && !feature.lookups && !mentions && !feature.selectionActions) throw new Error(`${prefix}: the feature implements nothing`);
  }

  _toStored(feature) {
    return {
      label: String(feature.label || feature.id).trim(),
      enrichContext: feature.enrichContext || null,
      lookups: feature.lookups || null,
      mentions: feature.mentions || null,
      selectionActions: feature.selectionActions || null,
    };
  }

  _toListed(feature) {
    return {
      id: feature.id,
      label: feature.label,
      enriches: !!feature.enrichContext,
      lookups: !!feature.lookups,
      mentions: !!feature.mentions,
      selectionActions: !!feature.selectionActions,
    };
  }

  static _actionOf(featureId, action) {
    const given = action || {};
    const id = String(given.id || '').trim();
    const label = String(given.label || '').trim();
    const instruction = String(given.instruction || '').trim();
    if (!id || !label || !instruction) return null;
    return {
      id: `${featureId}${ACTION_ID_SEPARATOR}${id}`,
      label,
      working: String(given.working || '').trim() || `${label}...`,
      instruction,
      empty: String(given.empty || '').trim(),
      think: given.think === true,
    };
  }

  _having(member) {
    return Array.from(this._entries.values()).filter((feature) => feature[member]);
  }

  static shared = new EditorFeatureRegistry();
}

module.exports = EditorFeatureRegistry;
