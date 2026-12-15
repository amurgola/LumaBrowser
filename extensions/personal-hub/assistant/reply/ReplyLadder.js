const ReplyMode = require('../models/ReplyMode');
const ReplyPurpose = require('../models/ReplyPurpose');

class ReplyLadder {
  static MODES = [ReplyMode.SILENT, ReplyMode.ASK_FOR_DETAIL, ReplyMode.ACKNOWLEDGE, ReplyMode.FULL_REPLY];

  static NEEDS = {
    [ReplyPurpose.HOLD]: ReplyMode.ASK_FOR_DETAIL,
    [ReplyPurpose.ASK_FOR_DETAIL]: ReplyMode.ASK_FOR_DETAIL,
    [ReplyPurpose.KNOWN_ISSUE]: ReplyMode.ASK_FOR_DETAIL,
    [ReplyPurpose.ACKNOWLEDGE]: ReplyMode.ACKNOWLEDGE,
    [ReplyPurpose.HANDOFF]: ReplyMode.ACKNOWLEDGE,
    [ReplyPurpose.FULL_REPLY]: ReplyMode.FULL_REPLY,
  };

  static HOLDS = [ReplyPurpose.HOLD, ReplyPurpose.ASK_FOR_DETAIL];

  static allows(mode, purpose) {
    const needed = ReplyLadder.NEEDS[ReplyPurpose.require(purpose)];
    return ReplyLadder.rank(mode) >= ReplyLadder.rank(needed);
  }

  static rank(mode) {
    return ReplyLadder.MODES.indexOf(ReplyMode.require(mode));
  }

  static stricter(modeA, modeB) {
    return ReplyLadder.rank(modeA) <= ReplyLadder.rank(modeB) ? modeA : modeB;
  }

  static isHold(purpose) {
    return ReplyLadder.HOLDS.includes(purpose);
  }
}

module.exports = ReplyLadder;
