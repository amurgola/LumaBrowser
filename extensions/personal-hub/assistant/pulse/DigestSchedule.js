const AssistantEvents = require('../events/AssistantEvents');
const DigestState = require('../models/DigestState');
const PulseClock = require('./PulseClock');

class DigestSchedule {
  constructor({ digests, records, settings, bus }) {
    this._digests = digests;
    this._records = records;
    this._settings = settings;
    this._bus = bus;
  }

  async runDue(moment) {
    const settings = this._settings.load();
    const slot = PulseClock.latestSlot(moment, settings.digestTimes, settings.workHours.timeZone);
    if (!slot || !this._stillDeliverable(slot, moment, settings.digestTimes)) return null;
    const slotAt = slot.at.toISOString();
    const stored = this._records.bySlot(slotAt);
    if (stored && stored.state !== DigestState.PENDING) return null;
    if (!stored) this._bus.emit(AssistantEvents.DIGEST_DUE, { slotAt });
    const digest = await this._digests.build(slotAt);
    await this._digests.deliver(digest.id);
    return slotAt;
  }

  _stillDeliverable(slot, moment, digestTimes) {
    if (!PulseClock.isLastOfDay(slot, digestTimes)) return true;
    return moment.getTime() - slot.at.getTime() <= PulseClock.LATE_GRACE_MINUTES * PulseClock.MINUTE_MS;
  }
}

module.exports = DigestSchedule;
