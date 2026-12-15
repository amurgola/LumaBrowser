const Evidence = require('../models/Evidence');
const EvidenceKind = require('../models/EvidenceKind');
const Severity = require('../models/Severity');
const SourceKind = require('../models/SourceKind');

class ReportValidator {
  static INVALID = 'INVALID';
  static MAX_TITLE = 200;
  static MAX_ID = 100;
  static MAX_SYSTEM = 120;
  static MAX_TEXT = 2000;
  static MAX_SOURCE = 120;
  static MAX_URL = 2000;
  static MAX_EVIDENCE = 20;
  static MAX_COUNTS = 10;
  static MAX_FUTURE_MS = 5 * 60 * 1000;
  static MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
  static WEB_LINK = /^https?:\/\/\S+$/i;

  static clean(report, reporter, now) {
    const sent = ReportValidator._object(report, 'report');
    return {
      reporterId: reporter.id,
      sourceKind: ReportValidator._sourceKind(sent.sourceKind, reporter.sourceKind),
      contextId: ReportValidator._optionalText(sent.contextId, 'contextId', ReportValidator.MAX_ID) || reporter.contextId || null,
      system: ReportValidator._optionalText(sent.system, 'system', ReportValidator.MAX_SYSTEM) || reporter.system || '',
      severityClaim: ReportValidator._severity(sent.severityClaim),
      title: ReportValidator._title(sent.title),
      evidence: [...ReportValidator._evidence(sent.evidence, reporter.name), ...ReportValidator._counts(sent.counts, reporter.name)],
      observedAt: ReportValidator._observedAt(sent.observedAt, now),
    };
  }

  static trimEvidence(entries) {
    return (entries || []).slice(0, ReportValidator.MAX_EVIDENCE).map((entry) => {
      const evidence = Evidence.from(entry);
      return evidence.with({ text: evidence.text.slice(0, ReportValidator.MAX_TEXT), url: evidence.url.slice(0, ReportValidator.MAX_URL) });
    });
  }

  static _sourceKind(value, fallback) {
    if (value === undefined || value === null || value === '') return fallback || SourceKind.SCHEDULED_TASK;
    if (!SourceKind.has(value) || value === SourceKind.PERSON) ReportValidator._fail(`sourceKind must be one of ${SourceKind.ALL.filter((kind) => kind !== SourceKind.PERSON).join(', ')}`);
    return value;
  }

  static _severity(value) {
    if (value === undefined || value === null || value === '') return Severity.SUSPECTED_OUTAGE;
    if (!Severity.has(value)) ReportValidator._fail(`severityClaim must be one of ${Severity.ALL.join(', ')}`);
    return value;
  }

  static _title(value) {
    const title = ReportValidator._optionalText(value, 'title', ReportValidator.MAX_TITLE);
    if (!title) ReportValidator._fail('title is required');
    return title;
  }

  static _evidence(entries, sourceName) {
    if (entries === undefined || entries === null) return [];
    if (!Array.isArray(entries)) ReportValidator._fail('evidence must be a list');
    if (entries.length > ReportValidator.MAX_EVIDENCE) ReportValidator._fail(`evidence has at most ${ReportValidator.MAX_EVIDENCE} entries`);
    return entries.map((entry, index) => ReportValidator._evidenceEntry(typeof entry === 'string' ? { text: entry } : entry, index, sourceName));
  }

  static _evidenceEntry(entry, index, sourceName) {
    const label = `evidence[${index}]`;
    const sent = ReportValidator._object(entry, label);
    const kind = sent.kind ? String(sent.kind) : EvidenceKind.REPORT;
    if (!EvidenceKind.has(kind)) ReportValidator._fail(`${label}.kind must be one of ${EvidenceKind.ALL.join(', ')}`);
    const text = ReportValidator._optionalText(sent.text, `${label}.text`, ReportValidator.MAX_TEXT);
    const url = ReportValidator._link(sent.url, `${label}.url`);
    if (!text && !url) ReportValidator._fail(`${label} needs a text or a url`);
    return Evidence.from({
      kind, text, url,
      source: ReportValidator._optionalText(sent.source, `${label}.source`, ReportValidator.MAX_SOURCE) || sourceName || '',
      at: ReportValidator._optionalTime(sent.at, `${label}.at`),
    });
  }

  static _counts(counts, sourceName) {
    if (counts === undefined || counts === null) return [];
    const sent = ReportValidator._object(counts, 'counts');
    const entries = Object.entries(sent);
    if (entries.length > ReportValidator.MAX_COUNTS) ReportValidator._fail(`counts has at most ${ReportValidator.MAX_COUNTS} entries`);
    if (!entries.length) return [];
    const parts = entries.map(([name, value]) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) ReportValidator._fail(`counts.${name} must be a number`);
      return `${String(name).slice(0, ReportValidator.MAX_SOURCE)}: ${value}`;
    });
    return [Evidence.from({ kind: EvidenceKind.REPORT, source: sourceName || '', text: parts.join(', ') })];
  }

  static _observedAt(value, now) {
    if (value === undefined || value === null || value === '') return now.toISOString();
    const at = Date.parse(String(value));
    if (!Number.isFinite(at)) ReportValidator._fail('observedAt is not a time');
    if (at > now.getTime() + ReportValidator.MAX_FUTURE_MS) ReportValidator._fail('observedAt is in the future');
    if (at < now.getTime() - ReportValidator.MAX_AGE_MS) ReportValidator._fail('observedAt is more than a week old');
    return new Date(at).toISOString();
  }

  static _optionalTime(value, label) {
    if (value === undefined || value === null || value === '') return null;
    if (!Number.isFinite(Date.parse(String(value)))) ReportValidator._fail(`${label} is not a time`);
    return new Date(Date.parse(String(value))).toISOString();
  }

  static _link(value, label) {
    const url = ReportValidator._optionalText(value, label, ReportValidator.MAX_URL);
    if (url && !ReportValidator.WEB_LINK.test(url)) ReportValidator._fail(`${label} must be an http or https link`);
    return url;
  }

  static _optionalText(value, label, max) {
    if (value === undefined || value === null) return '';
    if (typeof value !== 'string' && typeof value !== 'number') ReportValidator._fail(`${label} must be text`);
    return String(value).trim().slice(0, max);
  }

  static _object(value, label) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) ReportValidator._fail(`${label} must be an object`);
    return value;
  }

  static _fail(message) {
    const error = new Error(`Invalid report: ${message}`);
    error.code = ReportValidator.INVALID;
    throw error;
  }
}

module.exports = ReportValidator;
