const Evidence = require('../models/Evidence');
const EvidenceKind = require('../models/EvidenceKind');
const Severity = require('../models/Severity');

class InvestigationRound {
  static TIMEOUT_MS = 20000;

  constructor({ investigators = [], timeoutMs = InvestigationRound.TIMEOUT_MS, now }) {
    this._investigators = investigators;
    this._timeoutMs = timeoutMs;
    this._now = now;
  }

  async run(item) {
    const applicable = this._applicable(item);
    const findings = await Promise.all(applicable.map((investigator) => this._investigate(investigator, item)));
    return {
      evidence: findings.flatMap((finding) => finding.evidence),
      confirmed: InvestigationRound._confirmed(findings),
      severityHint: InvestigationRound._hint(findings),
      ran: applicable.map((investigator) => investigator.id),
    };
  }

  _applicable(item) {
    return this._investigators.filter((investigator) => {
      try { return investigator.appliesTo(item) === true; } catch (_) { return false; }
    });
  }

  async _investigate(investigator, item) {
    let found;
    try {
      found = await this._withinLimit(Promise.resolve().then(() => investigator.investigate(item)));
    } catch (error) {
      found = { evidence: [], confirmed: null, severityHint: null, note: `Could not check: ${(error && error.message) || String(error)}` };
    }
    return this._normalize(investigator.id, found || {});
  }

  _withinLimit(promise) {
    let timer = null;
    const limit = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`no answer within ${Math.round(this._timeoutMs / 1000)} seconds`)), this._timeoutMs);
      if (timer.unref) timer.unref();
    });
    return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
  }

  _normalize(id, found) {
    const at = this._now().toISOString();
    const evidence = Evidence.fromList(found.evidence).map((piece) => piece.with({ source: piece.source || id, at: piece.at || at }));
    if (!evidence.length && found.note) evidence.push(Evidence.from({ kind: EvidenceKind.NOTE, source: id, text: String(found.note), at }));
    const confirmed = found.confirmed === true || found.confirmed === false ? found.confirmed : null;
    return { evidence, confirmed, severityHint: Severity.has(found.severityHint) ? found.severityHint : null };
  }

  static _confirmed(findings) {
    if (findings.some((finding) => finding.confirmed === true)) return true;
    if (findings.some((finding) => finding.confirmed === false)) return false;
    return null;
  }

  static _hint(findings) {
    const hints = findings.filter((finding) => finding.confirmed === true && finding.severityHint).map((finding) => finding.severityHint);
    return hints.sort((first, second) => Severity.rank(first) - Severity.rank(second))[0] || null;
  }
}

module.exports = InvestigationRound;
