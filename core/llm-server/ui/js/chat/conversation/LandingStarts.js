import LandingStartStore from './LandingStartStore.js';

export default class LandingStarts {
  static MAX = 6;
  static MAX_TABS = 2;

  static REMOVE_TITLES = Object.freeze({ tab: 'Stop suggesting open pages', conversation: 'Stop suggesting my last chat', seed: 'Remove this start' });

  static build({ tabs = [], conversations = [], seeds = [], prefs = null, now = Date.now() } = {}) {
    const hidden = (prefs && prefs.hidden) || [];
    const cards = [];
    for (const tab of hidden.includes('tab') ? [] : LandingStarts.webTabs(tabs).slice(0, LandingStarts.MAX_TABS)) {
      cards.push({ kind: 'tab', title: tab.title || LandingStarts.host(tab.url), desc: 'Ask about ' + LandingStarts.host(tab.url), favicon: tab.favicon || '', tab });
    }
    const last = hidden.includes('conversation') ? null : LandingStarts.lastConversation(conversations);
    if (last) {
      cards.push({ kind: 'conversation', title: last.title || 'Untitled chat', desc: 'Pick up where you left off, ' + LandingStarts.ago(last.updatedAt, now), id: last.id });
    }
    cards.push(...LandingStarts.customSeeds(prefs));
    for (const card of LandingStarts.builtInSeeds(seeds, prefs)) {
      if (cards.length >= LandingStarts.MAX) break;
      cards.push(card);
    }
    return cards.map((card) => ({ ...card, editable: card.kind === 'seed', removeTitle: LandingStarts.REMOVE_TITLES[card.kind] || '' }));
  }

  static customSeeds(prefs) {
    return ((prefs && prefs.custom) || []).map((starter) => LandingStarts._seedCard(LandingStartStore.CUSTOM + starter.id, starter));
  }

  static builtInSeeds(seeds, prefs) {
    const removed = (prefs && prefs.removed) || [];
    const edited = (prefs && prefs.edited) || {};
    return (seeds || []).map(([label, , seed, desc]) => {
      const key = LandingStartStore.DEFAULT + label;
      return removed.includes(key) ? null : LandingStarts._seedCard(key, edited[key] || { title: label, desc, seed });
    }).filter(Boolean);
  }

  static _seedCard(seedKey, starter) {
    return { kind: 'seed', seedKey, title: starter.title, desc: starter.desc || '', seed: starter.seed };
  }

  static webTabs(tabs) {
    return (tabs || []).filter((t) => t && /^https?:\/\//i.test(t.url || '') && !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//i.test(t.url));
  }

  static lastConversation(conversations) {
    let best = null;
    for (const c of conversations || []) {
      if (!c || c.parentConversationId) continue;
      if (!best || String(c.updatedAt || '') > String(best.updatedAt || '')) best = c;
    }
    return best;
  }

  static host(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (_) { return url || ''; }
  }

  static ago(iso, now = Date.now()) {
    const t = Date.parse(iso || '');
    if (!Number.isFinite(t)) return 'earlier';
    const min = Math.max(0, Math.round((now - t) / 60000));
    if (min < 1) return 'just now';
    if (min < 60) return min + (min === 1 ? ' minute ago' : ' minutes ago');
    const hours = Math.round(min / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    const days = Math.round(hours / 24);
    if (days === 1) return 'yesterday';
    if (days < 7) return days + ' days ago';
    return 'on ' + new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
}
