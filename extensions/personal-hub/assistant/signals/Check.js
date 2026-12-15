const CheckResult = require('../models/CheckResult');
const CheckStatus = require('../models/CheckStatus');
const EvidenceKind = require('../models/EvidenceKind');
const Severity = require('../models/Severity');

class Check {
  static DEFAULT_INTERVAL_MS = 300000;
  static TYPE = '';
  static LABEL = '';
  static FIELDS = [];

  constructor(config = {}, tools = {}) {
    this.config = Object.freeze({ ...(config || {}) });
    this.tools = tools || {};
  }

  get id() {
    if (this.config.id) return String(this.config.id);
    throw new Error(`${this.constructor.name} must define id`);
  }

  get name() {
    return this.config.name ? String(this.config.name) : this.id;
  }

  get contextId() {
    return this.config.contextId || null;
  }

  get system() {
    return this.config.system ? String(this.config.system) : '';
  }

  get intervalMs() {
    const interval = Number(this.config.intervalMs);
    return Number.isFinite(interval) && interval > 0 ? interval : Check.DEFAULT_INTERVAL_MS;
  }

  async run(_options) {
    throw new Error(`${this.constructor.name} must implement run({ now })`);
  }

  healthy(now) {
    return CheckResult.from({ checkId: this.id, status: CheckStatus.HEALTHY, ranAt: now });
  }

  failing(now, { title, severityClaim = null, evidence = [] }) {
    return CheckResult.from({
      checkId: this.id,
      status: CheckStatus.FAILING,
      title,
      severityClaim: severityClaim || this.config.severityClaim || Severity.SUSPECTED_OUTAGE,
      evidence: evidence.map((entry) => {
        const plain = entry.toJSON ? entry.toJSON() : entry;
        return { kind: EvidenceKind.REPORT, source: this.name, ...plain, at: plain.at || now };
      }),
      ranAt: now,
    });
  }

  errored(now, reason) {
    return CheckResult.from({ checkId: this.id, status: CheckStatus.ERROR, error: String(reason || 'The check could not run'), ranAt: now });
  }
}

module.exports = Check;
