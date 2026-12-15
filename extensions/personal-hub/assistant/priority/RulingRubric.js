const RecordId = require('../../../../core/database/RecordId');
const Ruling = require('../models/Ruling');
const RulingConditions = require('../models/RulingConditions');
const RulingOrigin = require('../models/RulingOrigin');
const DecisionOutcome = require('../models/DecisionOutcome');
const FirstAction = require('../models/FirstAction');
const DefaultRulings = require('./DefaultRulings');
const RulingWords = require('./RulingWords');

class RulingRubric {
  static ID_PREFIX = 'rul';
  static REMOVABLE = [RulingOrigin.USER, RulingOrigin.CORRECTION];

  constructor({ rulings, now = () => new Date() }) {
    this._rulings = rulings;
    this._now = now;
  }

  all() {
    const stored = this._rulings.listAll();
    const storedIds = new Set(stored.map((ruling) => ruling.id));
    return [...stored, ...DefaultRulings.list().filter((ruling) => !storedIds.has(ruling.id))];
  }

  enabled() {
    return this.all().filter((ruling) => ruling.enabled);
  }

  find(id) {
    return this.all().find((ruling) => ruling.id === id) || null;
  }

  add(fields, origin = RulingOrigin.USER) {
    const ruling = RulingRubric.build({ origin, ...fields, id: (fields && fields.id) || RecordId.create(RulingRubric.ID_PREFIX), createdAt: this._now() });
    return this._rulings.save(ruling);
  }

  setEnabled(id, enabled) {
    return this._edit(id, { enabled: !!enabled });
  }

  setOutcome(id, outcome) {
    return this._edit(id, { outcome });
  }

  remove(id) {
    const ruling = this._require(id);
    if (!RulingRubric.REMOVABLE.includes(ruling.origin)) throw new Error('Only your own rulings and corrections can be removed. Switch this one off instead.');
    return this._rulings.delete(id);
  }

  saveCorrection(fields) {
    const conditions = JSON.stringify(RulingConditions.from(fields.conditions).toJSON());
    for (const earlier of this._rulings.byOrigin(RulingOrigin.CORRECTION)) {
      if (JSON.stringify(earlier.conditions.toJSON()) === conditions) this._rulings.delete(earlier.id);
    }
    return this.add(fields, RulingOrigin.CORRECTION);
  }

  static build(fields) {
    const source = fields || {};
    const conditions = RulingConditions.from(source.conditions || {});
    const outcome = source.outcome || null;
    const firstAction = source.firstAction || null;
    if (!outcome && !firstAction) throw new Error(RulingWords.REFUSALS.noEffect);
    if (outcome === DecisionOutcome.INTERRUPT && !conditions.readsContent()) throw new Error(RulingWords.REFUSALS.interruptWithoutContent);
    if (outcome === DecisionOutcome.PARK && !(Number(source.resurfaceAfterMinutes) > 0)) throw new Error(RulingWords.REFUSALS.parkWithoutTime);
    if (source.delegateTo && firstAction !== FirstAction.DELEGATE) throw new Error(RulingWords.REFUSALS.delegateWithoutAction);
    return Ruling.from({ ...source, conditions });
  }

  _edit(id, changes) {
    const ruling = this._require(id);
    return this._rulings.save(RulingRubric.build({ ...ruling.toJSON(), ...changes, updatedAt: this._now() }));
  }

  _require(id) {
    const ruling = this.find(id);
    if (!ruling) throw new Error('That ruling no longer exists.');
    return ruling;
  }
}

module.exports = RulingRubric;
