const SourceKind = require('../models/SourceKind');

class McpInvestigatorConfig {
  static LOOKBACK_MINUTES = 60;
  static MINIMUM_FOUND = 1;
  static MAX_EVIDENCE = 5;

  static from(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('An investigator must be an object');
    const id = McpInvestigatorConfig._requiredText(raw.id, 'id');
    return Object.freeze({
      id,
      label: String(raw.label || id),
      contexts: McpInvestigatorConfig._texts(raw.contexts, `${id}.contexts`),
      systems: McpInvestigatorConfig._texts(raw.systems, `${id}.systems`),
      sourceKinds: raw.sourceKinds === undefined ? [SourceKind.PERSON] : SourceKind.requireList(McpInvestigatorConfig._list(raw.sourceKinds, `${id}.sourceKinds`), `${id}.sourceKinds`),
      tool: McpInvestigatorConfig._requiredText(raw.tool, `${id}.tool`),
      args: McpInvestigatorConfig._object(raw.args, `${id}.args`),
      lookbackMinutes: McpInvestigatorConfig._positive(raw.lookbackMinutes, McpInvestigatorConfig.LOOKBACK_MINUTES, `${id}.lookbackMinutes`),
      read: McpInvestigatorConfig._read(raw.read, id),
      minimumFound: McpInvestigatorConfig._positive(raw.minimumFound, McpInvestigatorConfig.MINIMUM_FOUND, `${id}.minimumFound`),
      maxEvidence: McpInvestigatorConfig._positive(raw.maxEvidence, McpInvestigatorConfig.MAX_EVIDENCE, `${id}.maxEvidence`),
    });
  }

  static _read(raw, id) {
    const read = McpInvestigatorConfig._object(raw, `${id}.read`);
    const text = typeof read.text === 'string' ? [read.text] : McpInvestigatorConfig._texts(read.text, `${id}.read.text`);
    return Object.freeze({ list: String(read.list || ''), text, time: String(read.time || ''), url: String(read.url || '') });
  }

  static _requiredText(value, label) {
    const text = value === undefined || value === null ? '' : String(value).trim();
    if (!text) throw new Error(`Investigator ${label} is required`);
    return text;
  }

  static _texts(value, label) {
    return Object.freeze(McpInvestigatorConfig._list(value, label).map((entry) => String(entry).trim()).filter(Boolean));
  }

  static _list(value, label) {
    if (value === undefined || value === null) return [];
    if (!Array.isArray(value)) throw new Error(`Investigator ${label} must be a list`);
    return value;
  }

  static _object(value, label) {
    if (value === undefined || value === null) return Object.freeze({});
    if (typeof value !== 'object' || Array.isArray(value)) throw new Error(`Investigator ${label} must be an object`);
    return Object.freeze({ ...value });
  }

  static _positive(value, fallback, label) {
    if (value === undefined || value === null || value === '') return fallback;
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1) throw new Error(`Investigator ${label} must be a whole number of at least 1`);
    return number;
  }
}

module.exports = McpInvestigatorConfig;
