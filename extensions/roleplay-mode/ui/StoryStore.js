import RoleplayPageAssets from './RoleplayPageAssets.js';

export default class StoryStore {
  static async save(ctx, data, how, previous) {
    const timeline = RoleplayPageAssets.timeline();
    if (timeline && data) {
      try {
        timeline.ensure(data);
        if (how === 'reset') timeline.reset(data);
        else if (how === 'definitions') { timeline.syncDefinitions(data, previous || {}); timeline.commit(data, data.headId || null); }
        else if (how === 'head') timeline.commit(data, data.headId || null);
      } catch (_) {}
    }
    await ctx.setMeta({ data });
  }

  static async stored(ctx) {
    const meta = ctx && ctx.api && ctx.api.conv && ctx.api.conv.meta;
    if (meta && typeof meta.get === 'function' && ctx.conversationId) {
      try {
        const reply = await meta.get(ctx.conversationId);
        const data = reply && reply.success && reply.meta && reply.meta.data;
        if (data && typeof data === 'object') return data;
      } catch (_) {}
    }
    return (ctx && ctx.meta && ctx.meta.data) || null;
  }

  static async change(ctx, how, apply) {
    const data = await StoryStore.stored(ctx);
    if (!data) return null;
    apply(data);
    try { await StoryStore.save(ctx, data, how); } catch (_) {}
    return data;
  }

  static held(ctx) {
    return !!(ctx && typeof ctx.busy === 'function' && ctx.busy());
  }

  static async followThread(ctx) {
    const timeline = RoleplayPageAssets.timeline();
    const conv = ctx && ctx.api && ctx.api.conv;
    if (!timeline || !(ctx && ctx.meta && ctx.meta.data) || !ctx.conversationId || !conv || typeof conv.messages !== 'function') return null;
    const messages = await StoryStore._threadMessages(conv, ctx.conversationId);
    if (!messages.length) return null;
    const data = await StoryStore.stored(ctx);
    if (!data) return null;
    const castBefore = StoryStore._castIds(data);
    const added = timeline.ensure(data);
    const moved = timeline.materialize(data, messages.map((message) => message.id));
    if (!added && !moved) return null;
    try { await ctx.setMeta({ data }); } catch (_) {}
    return { castChanged: castBefore !== StoryStore._castIds(data) };
  }

  static async _threadMessages(conv, conversationId) {
    try {
      const reply = await conv.messages(conversationId);
      return (reply && Array.isArray(reply.messages)) ? reply.messages : [];
    } catch (_) { return []; }
  }

  static _castIds(data) {
    return (data.characters || []).map((character) => character && character.id).join('|');
  }
}
