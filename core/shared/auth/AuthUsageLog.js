const UsageLevel = require('./UsageLevel');

class AuthUsageLog {
  static LEVEL_KEY = 'core.auth.usageLevel';
  static CALLER = 'core.auth';
  static CALLER_META = { label: 'Authentication and usage', description: 'Who signed in to the API, MCP and Network Sharing, and what they used (at the Verbose usage level)' };
  static VERIFY_ACTION = 'verify';
  static USAGE_ACTION = 'usage';
  static VERIFIED = 'verified';

  constructor({ db, store, activityLog = null }) {
    this._db = db;
    this._store = store;
    this._logger = activityLog ? activityLog.forCaller(AuthUsageLog.CALLER, AuthUsageLog.CALLER_META) : null;
  }

  level() {
    return UsageLevel.normalize(this._db.get(AuthUsageLog.LEVEL_KEY, UsageLevel.DEFAULT));
  }

  setLevel(level) {
    if (!UsageLevel.ALL.includes(level)) return { success: false, error: `Usage level must be one of ${UsageLevel.ALL.join(', ')}` };
    this._db.set(AuthUsageLog.LEVEL_KEY, level);
    return { success: true, level };
  }

  record(principal, delta = {}) {
    if (!principal || !principal.id) return;
    const level = this.level();
    this._store.record(principal.id, UsageLevel.tracksModels(level) ? delta : AuthUsageLog._countsOnly(delta));
    if (UsageLevel.logsRequests(level)) this._logUsage(principal, delta);
  }

  usageOf(principalId) {
    return this._store.get(principalId);
  }

  follow(registry) {
    return registry.observe((event) => this._onVerification(event));
  }

  _onVerification(event) {
    if (!UsageLevel.logsRequests(this.level())) return;
    this._write({
      action: AuthUsageLog.VERIFY_ACTION,
      result: event.outcome === AuthUsageLog.VERIFIED ? 'success' : 'failure',
      summary: AuthUsageLog._verificationSummary(event),
      details: AuthUsageLog._verificationDetails(event),
    });
  }

  _logUsage(principal, delta) {
    this._write({
      action: AuthUsageLog.USAGE_ACTION,
      result: 'info',
      summary: `${principal.label || principal.id} used ${AuthUsageLog._usedText(delta)}`,
      details: { principalId: principal.id, type: principal.type || null, verifier: principal.verifier || null, ...delta },
    });
  }

  _write(entry) {
    if (!this._logger) return;
    try { this._logger.log(entry); } catch (_) {}
  }

  static _countsOnly({ tokens, images, videos }) {
    return { tokens, images, videos };
  }

  static _verificationSummary(event) {
    const who = event.principal ? `${event.principal.label} (${event.type})` : `a ${event.scheme} credential`;
    const where = [event.realm, event.method, event.path].filter(Boolean).join(' ');
    return `${event.outcome}: ${who} on ${where}`;
  }

  static _verificationDetails(event) {
    return {
      outcome: event.outcome,
      realm: event.realm,
      scheme: event.scheme,
      type: event.type,
      verifier: event.verifier,
      principalId: event.principal ? event.principal.id : null,
      ip: event.ip,
      method: event.method,
      path: event.path,
    };
  }

  static _usedText({ tokens = 0, images = 0, videos = 0, model = null }) {
    const parts = [`${tokens || 0} tokens`];
    if (images) parts.push(`${images} images`);
    if (videos) parts.push(`${videos} videos`);
    return model ? `${parts.join(', ')} on ${model}` : parts.join(', ');
  }
}

module.exports = AuthUsageLog;
