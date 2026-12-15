const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');
const ModelText = require('../../ModelText');
const SpokenTitle = require('../signals/SpokenTitle');

class HeldItemCard {
  static TITLE_LIMIT = 120;
  static COVERS_EARLIER = 'earlier';
  static COVERS_LATER = 'later';
  static COVERS_LINES = {
    earlier: 'Earlier messages in this conversation are covered here too.',
    later: 'Later messages in this conversation are covered here too.',
  };
  static LINE_LIMIT = 200;
  static ACTION_LABELS = {
    MakeTask: 'Make it a task',
    MarkImportant: 'Mark important',
    Dismiss: 'Dismiss',
    BlockSender: 'Block sender',
    Delegate: 'Hand it off',
  };

  static build({ id, entry, rank, why, at }) {
    const { debriefItem, item, triage, decision } = entry;
    const links = HeldItemCard._links(debriefItem, item, decision);
    return {
      id,
      kind: StageCardKind.DEBRIEF,
      producer: CardProducer.DEBRIEF,
      title: HeldItemCard._title(entry),
      lines: [...HeldItemCard._lines(debriefItem, item, triage), HeldItemCard.COVERS_LINES[entry.covers]].filter(Boolean),
      evidence: triage ? triage.evidence : [],
      why: why || '',
      actions: debriefItem.allowedAnswers.map((answer, index) => ({ id: answer, label: HeldItemCard.ACTION_LABELS[answer], primary: index === 0 })),
      delivery: Delivery.BOUNDARY,
      sound: Sound.NONE,
      links,
      correction: !!links.decisionId,
      rank,
      dedupeKey: `debrief:${debriefItem.id}`,
      createdAt: at,
    };
  }

  static _title({ item, contact }) {
    const sender = (contact && contact.name) || (item && item.senderName) || '';
    const subject = (item && (item.title || item.content)) || '';
    const repeatsSender = !!sender && [sender, item && item.senderName].some((name) => SpokenTitle.sameName(name, subject));
    if (!subject || repeatsSender) return ModelText.clip(sender ? `Message from ${SpokenTitle.nameOf(sender)}` : 'A held message', HeldItemCard.TITLE_LIMIT);
    return ModelText.clip(sender ? `${sender}: ${subject}` : subject, HeldItemCard.TITLE_LIMIT);
  }

  static _lines(debriefItem, item, triage) {
    const lines = [debriefItem.prompt];
    const summary = HeldItemCard._withoutTitle((triage && triage.summary) || (item && item.title ? item.content : ''), item);
    if (summary) lines.push(ModelText.clip(summary, HeldItemCard.LINE_LIMIT));
    return lines.filter(Boolean);
  }

  static _withoutTitle(summary, item) {
    const text = String(summary || '').trim();
    const title = String((item && item.title) || '').trim();
    if (!title || !text.startsWith(title)) return text;
    return text.slice(title.length).replace(/^[\s:.,-]+/, '').trim();
  }

  static _links(debriefItem, item, decision) {
    const links = { debriefItemId: debriefItem.id };
    if (debriefItem.itemId) links.itemId = debriefItem.itemId;
    const decisionId = debriefItem.decisionId || (decision && decision.id);
    if (decisionId) links.decisionId = decisionId;
    const incidentId = debriefItem.incidentId || (item && item.incidentId);
    if (incidentId) links.incidentId = incidentId;
    if (item && item.taskId) links.taskId = item.taskId;
    return links;
  }
}

module.exports = HeldItemCard;
