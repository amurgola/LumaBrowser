const CardInputKind = require('../models/CardInputKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const Sound = require('../models/Sound');
const StageCardKind = require('../models/StageCardKind');

class RemindTomorrowCard {
  static CONFIRM = 'remind';
  static INPUT = 'input';
  static NOT_NOW = 'skip';
  static ASK = 'remindTomorrow';
  static LINE = 'It leaves your board until then and comes back by itself.';
  static INPUT_LABEL = 'Waiting on something? Say what.';
  static KEPT_PLACEHOLDER = 'Optional. Kept on the task.';
  static POSTED_PLACEHOLDER = 'Optional. Posted on the task as a comment.';
  static CONFIRMING = [RemindTomorrowCard.CONFIRM, RemindTomorrowCard.INPUT];

  static build({ id, task, label, passedTaskIds = [], at }) {
    return {
      id,
      kind: StageCardKind.NEXT_TASK,
      producer: CardProducer.PULSE,
      title: task.title || 'This task',
      lines: [RemindTomorrowCard.LINE],
      input: {
        kind: CardInputKind.TEXT, label: RemindTomorrowCard.INPUT_LABEL,
        placeholder: task.sourceId ? RemindTomorrowCard.POSTED_PLACEHOLDER : RemindTomorrowCard.KEPT_PLACEHOLDER,
      },
      actions: [
        { id: RemindTomorrowCard.CONFIRM, label, primary: true },
        { id: RemindTomorrowCard.NOT_NOW, label: 'Not now' },
      ],
      delivery: Delivery.BOUNDARY,
      sound: Sound.NONE,
      links: { taskId: task.id, passedTaskIds, ask: RemindTomorrowCard.ASK },
      dedupeKey: `remind-tomorrow:${task.id}`,
      createdAt: at,
    };
  }

  static isRemindCard(card) {
    return !!card && card.kind === StageCardKind.NEXT_TASK && card.producer === CardProducer.PULSE
      && !!card.links && card.links.ask === RemindTomorrowCard.ASK;
  }

  static commentFrom(input) {
    return input == null ? '' : String(input).trim();
  }
}

module.exports = RemindTomorrowCard;
