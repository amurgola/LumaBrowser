const ModelText = require('../../ModelText');
const Evidence = require('../models/Evidence');
const EvidenceKind = require('../models/EvidenceKind');
const IncidentState = require('../models/IncidentState');
const MachineSignal = require('./MachineSignal');

class TriageEvidence {
  static TEXT_CHARS = 300;

  gather({ item, followUp = null, incident = null, findings, previous = null, at }) {
    return this._distinct([
      ...(previous ? previous.evidence : []),
      ...this._machine(item, at),
      ...this._followUp(followUp, at),
      ...this._incident(incident, at),
      ...findings.evidence,
    ]);
  }

  _machine(item, at) {
    if (!MachineSignal.isMachine(item)) return [];
    const source = item.senderName || item.sourceId || item.channel;
    if (item.evidence.length) return item.evidence.map((piece) => piece.with({ kind: EvidenceKind.REPORT, source: piece.source || source, at: piece.at || item.receivedAt || at }));
    return [Evidence.from({
      kind: EvidenceKind.REPORT,
      source,
      text: ModelText.clip([item.title, item.content].filter(Boolean).join(': '), TriageEvidence.TEXT_CHARS),
      url: item.url,
      at: item.receivedAt || at,
    })];
  }

  _followUp(followUp, at) {
    if (!followUp) return [];
    return [Evidence.from({
      kind: EvidenceKind.MESSAGE,
      source: followUp.senderName || followUp.senderHandle || 'sender',
      text: ModelText.clip(followUp.content || followUp.title, TriageEvidence.TEXT_CHARS),
      url: followUp.url,
      at: followUp.receivedAt || at,
    })];
  }

  _incident(incident, at) {
    if (!incident || incident.state !== IncidentState.CONFIRMED) return [];
    return [Evidence.from({ kind: EvidenceKind.NOTE, source: 'incident', text: ModelText.clip(`Part of an incident already confirmed: ${incident.summary || incident.affectedSystem || incident.id}`, TriageEvidence.TEXT_CHARS), at })];
  }

  _distinct(evidence) {
    const seen = new Set();
    return evidence.filter((piece) => {
      const key = [piece.kind, piece.source, piece.text, piece.at].join('\u0000');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}

module.exports = TriageEvidence;
