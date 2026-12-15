const ReplyPolicy = require('../models/ReplyPolicy');
const ReplyLadder = require('./ReplyLadder');

class ReplyPolicyMerge {
  constructor({ policies, now }) {
    this._policies = policies;
    this._now = now;
  }

  merged(intoId, fromId) {
    const into = this._policies.get(intoId);
    const from = this._policies.get(fromId);
    if (!from) return into;
    const joined = into ? ReplyPolicyMerge.stricter(into, from) : from.with({ contactId: intoId });
    return this._policies.save(joined.with({ updatedAt: this._now().toISOString() }));
  }

  static stricter(a, b) {
    const personTold = a.personTold && b.personTold;
    return ReplyPolicy.from({
      contactId: a.contactId,
      mode: ReplyLadder.stricter(a.mode, b.mode),
      allowedChannels: a.allowedChannels.filter((channel) => b.allowedChannels.includes(channel)),
      neverChannels: [...new Set([...a.neverChannels, ...b.neverChannels])],
      personTold,
      toldAt: personTold ? [a.toldAt, b.toldAt].filter(Boolean).sort().pop() || null : null,
      toneNotes: [...new Set([a.toneNotes, b.toneNotes].map((notes) => String(notes || '').trim()).filter(Boolean))].join('\n'),
      disclosure: a.disclosure || b.disclosure,
      decidedAt: a.decidedAt || b.decidedAt,
    });
  }
}

module.exports = ReplyPolicyMerge;
