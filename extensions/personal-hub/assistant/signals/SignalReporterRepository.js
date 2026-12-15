const AssistantTable = require('../AssistantTable');
const SignalReporter = require('../models/SignalReporter');

class SignalReporterRepository extends AssistantTable {
  static TABLE = 'hub_assistant_reporters';
  static MODEL = SignalReporter;
  static COLUMNS = {
    id: 'id', name: 'name', sourceKind: 'source_kind', contextId: 'context_id', system: 'system', tokenHash: 'token_hash',
    createdAt: 'created_at', lastSeenAt: 'last_seen_at', revokedAt: 'revoked_at',
  };

  liveByTokenHash(tokenHash) {
    if (!tokenHash) return null;
    return this._selectOne('token_hash = ? AND revoked_at IS NULL', [tokenHash]);
  }

  listAll() {
    return this._select('', [], { order: 'name ASC' });
  }

  touch(id, at) {
    return this.update(id, { lastSeenAt: at });
  }

  revoke(id, at) {
    return this.update(id, { revokedAt: at });
  }
}

module.exports = SignalReporterRepository;
