const ModelText = require('../../ModelText');
const Evidence = require('../models/Evidence');
const EvidenceKind = require('../models/EvidenceKind');
const Investigator = require('./Investigator');
const McpInvestigatorConfig = require('./McpInvestigatorConfig');
const McpToolAnswer = require('./McpToolAnswer');

class McpConnectorInvestigator extends Investigator {
  static TEXT_CHARS = 300;
  static MINUTE_MS = 60000;

  constructor({ config, callTool, now, contextName = () => '' }) {
    super();
    this._config = McpInvestigatorConfig.from(config);
    this._callTool = callTool;
    this._now = now;
    this._contextName = contextName;
  }

  static fromSettings(configs, collaborators) {
    const investigators = [];
    const problems = [];
    for (const raw of Array.isArray(configs) ? configs : []) {
      try {
        investigators.push(new McpConnectorInvestigator({ ...collaborators, config: raw }));
      } catch (error) {
        problems.push(error.message);
      }
    }
    return { investigators, problems };
  }

  get id() {
    return this._config.id;
  }

  appliesTo(item) {
    if (!item || !this._config.sourceKinds.includes(item.sourceKind || 'Person')) return false;
    return this._servesContext(item.contextId) && this._servesSystem(item.affectedSystem);
  }

  async investigate(item) {
    try {
      const window = this._window();
      const answer = await this._callTool(this._config.tool, this._arguments(item, window));
      const read = McpToolAnswer.entries(answer, this._config.read.list);
      if (read.error) return this._couldNotCheck(read.error);
      return this._finding(this._recent(read.entries, window));
    } catch (error) {
      return this._couldNotCheck((error && error.message) || String(error));
    }
  }

  _servesContext(contextId) {
    if (!this._config.contexts.length) return true;
    if (!contextId) return false;
    const name = String(this._safeContextName(contextId) || '').toLowerCase();
    return this._config.contexts.some((context) => context === contextId || (name && context.toLowerCase() === name));
  }

  _safeContextName(contextId) {
    try { return this._contextName(contextId); } catch (_) { return ''; }
  }

  _servesSystem(system) {
    if (!this._config.systems.length || !system) return true;
    return this._config.systems.some((served) => served.toLowerCase() === String(system).toLowerCase());
  }

  _window() {
    const until = this._now();
    return { since: new Date(until.getTime() - this._config.lookbackMinutes * McpConnectorInvestigator.MINUTE_MS), until };
  }

  _arguments(item, window) {
    const values = {
      since: window.since.toISOString(),
      until: window.until.toISOString(),
      lookbackMinutes: String(this._config.lookbackMinutes),
      system: item.affectedSystem || '',
      context: this._safeContextName(item.contextId) || item.contextId || '',
    };
    const filled = {};
    for (const [name, value] of Object.entries(this._config.args)) {
      if (value === '{lookbackMinutes}') filled[name] = this._config.lookbackMinutes;
      else filled[name] = typeof value === 'string' ? value.replace(/\{(since|until|lookbackMinutes|system|context)\}/g, (_, key) => values[key]) : value;
    }
    return filled;
  }

  _recent(entries, window) {
    if (!this._config.read.time) return entries;
    return entries.filter((entry) => {
      const at = Date.parse(McpToolAnswer.field(entry, this._config.read.time));
      return !Number.isFinite(at) || at >= window.since.getTime();
    });
  }

  _finding(found) {
    const confirmed = found.length >= this._config.minimumFound;
    const note = found.length
      ? `${this._config.label}: ${found.length} found in the last ${this._config.lookbackMinutes} minutes.`
      : `${this._config.label}: none found in the last ${this._config.lookbackMinutes} minutes.`;
    const at = this._now().toISOString();
    const summary = Evidence.from({ kind: EvidenceKind.INVESTIGATION, source: this.id, text: note, at });
    const entries = found.slice(0, this._config.maxEvidence).map((entry) => this._evidenceOf(entry, at));
    return { evidence: [summary, ...entries], confirmed: confirmed ? true : null, severityHint: null, note };
  }

  _evidenceOf(entry, fallbackAt) {
    const read = this._config.read;
    const at = read.time ? Date.parse(McpToolAnswer.field(entry, read.time)) : NaN;
    return Evidence.from({
      kind: EvidenceKind.INVESTIGATION,
      source: this.id,
      text: ModelText.clip(this._textOf(entry), McpConnectorInvestigator.TEXT_CHARS),
      url: read.url ? String(McpToolAnswer.field(entry, read.url) || '') : '',
      at: Number.isFinite(at) ? new Date(at).toISOString() : fallbackAt,
    });
  }

  _textOf(entry) {
    if (!entry || typeof entry !== 'object') return String(entry);
    const fields = this._config.read.text;
    if (!fields.length) return JSON.stringify(entry);
    return fields.map((field) => McpToolAnswer.field(entry, field)).filter((value) => value !== undefined && value !== null && value !== '').join(': ');
  }

  _couldNotCheck(why) {
    return { evidence: [], confirmed: null, severityHint: null, note: `${this._config.label}: could not check (${why}).` };
  }
}

module.exports = McpConnectorInvestigator;
