const ModelText = require('../../ModelText');
const ItemReading = require('./ItemReading');

class IncidentWording {
  static TITLE_MAX = 120;
  static LINE_MAX = 110;

  constructor({ incidents, items }) {
    this._incidents = incidents;
    this._items = items;
  }

  running(incidentId, fallback = '') {
    const attachments = this._incidents.attachments(incidentId);
    if (!attachments.length) return fallback;
    const opener = this._items.get(attachments[0].itemId);
    const latest = attachments.length > 1 ? this._items.get(attachments[attachments.length - 1].itemId) : null;
    const raise = attachments.slice(1).filter((attachment) => attachment.changedPicture).pop();
    const parts = [
      opener ? IncidentWording._sentence(ItemReading.line(opener, IncidentWording.LINE_MAX)) : fallback,
      raise ? raise.reason : '',
      latest ? IncidentWording._sentence(`Latest from ${ItemReading.who(latest)}: ${ItemReading.line(latest, IncidentWording.LINE_MAX)}`) : '',
    ];
    return parts.filter(Boolean).join(' ');
  }

  taskTitle(item, affectedSystem = '') {
    const words = item.title || item.content || (affectedSystem ? `Problem with ${affectedSystem}` : 'A reported problem');
    return ModelText.clip(words, IncidentWording.TITLE_MAX);
  }

  static _sentence(text) {
    return /[.!?]$/.test(text) ? text : `${text}.`;
  }
}

module.exports = IncidentWording;
