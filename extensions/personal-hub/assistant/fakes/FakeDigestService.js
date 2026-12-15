const ScriptedFake = require('./ScriptedFake');
const Digest = require('../models/Digest');
const DigestState = require('../models/DigestState');
const PushKind = require('../models/PushKind');
const AssistantEvents = require('../events/AssistantEvents');

class FakeDigestService extends ScriptedFake {
  constructor({ push = null, ...options } = {}) {
    super(options);
    this._push = push;
    this._pending = [];
    this.digests = new Map();
  }

  collect(entry) {
    this._pending.push(entry);
  }

  async build(slotAt) {
    return this._call('build', [slotAt], () => {
      const existing = [...this.digests.values()].find((digest) => digest.slotAt === slotAt);
      if (existing) return existing;
      const entries = this._pending.splice(0).map((entry, rank) => ({ rank, ...entry }));
      const digest = Digest.from({ id: this._id('dig'), slotAt, builtAt: this._nowIso(), entries, state: entries.length ? DigestState.PENDING : DigestState.EMPTY });
      this.digests.set(digest.id, digest);
      return digest;
    });
  }

  async deliver(digestId) {
    return this._call('deliver', [digestId], async () => {
      const digest = this.digests.get(digestId);
      if (digest.state === DigestState.EMPTY) return digest;
      const pushed = this._push
        ? await this._push.push({ kind: PushKind.DIGEST, title: 'Digest', body: digest.entries.map((entry) => entry.line || entry.title).join('\n'), refs: { digestId } })
        : { delivered: [], failed: [] };
      const at = this._nowIso();
      const delivered = digest.with({
        state: DigestState.DELIVERED, deliveredInHubAt: at,
        deliveredTo: [...pushed.delivered.map((deviceId) => ({ deviceId, at, ok: true })), ...pushed.failed.map((failure) => ({ deviceId: failure.deviceId, at, ok: false }))],
      });
      this.digests.set(digestId, delivered);
      this._emit(AssistantEvents.DIGEST_DELIVERED, { digest: delivered });
      return delivered;
    });
  }

  current() {
    return this._call('current', [], () => this.list({ limit: 1 })[0] || null);
  }

  list({ limit = 20 } = {}) {
    return this._call('list', [{ limit }], () => [...this.digests.values()]
      .filter((digest) => digest.state === DigestState.DELIVERED)
      .sort((a, b) => b.slotAt.localeCompare(a.slotAt))
      .slice(0, limit));
  }
}

module.exports = FakeDigestService;
