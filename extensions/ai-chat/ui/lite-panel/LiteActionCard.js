export default class LiteActionCard {
  static DETAIL_MAX = 200;
  static TAKEOVER_FALLBACK = 'The page needs you (a login or verification step).';

  static row(tool, index, answered) {
    const spec = tool.status === 'approval' ? LiteActionCard._approval(tool) : LiteActionCard._takeover(tool);
    return {
      key: `step-${index}`,
      kind: 'card',
      index,
      title: spec.title,
      detail: spec.detail.slice(0, LiteActionCard.DETAIL_MAX),
      buttons: spec.buttons.map(([label, primary, choice]) => ({ key: choice, label, tone: primary ? 'primary' : '', disabled: answered, choice })),
    };
  }

  static async answer(api, choice) {
    const [kind, decision] = String(choice).split(':');
    try {
      if (kind === 'approval') await api.chat.approvalRespond(decision);
      else await api.chat.takeoverRespond(decision);
    } catch (_) {}
  }

  static _approval(tool) {
    return {
      title: 'Approve this?',
      detail: String(tool.detail || tool.tool || ''),
      buttons: [['Allow once', true, 'approval:once'], ['Allow for this run', false, 'approval:run'], ['Decline', false, 'approval:reject']],
    };
  }

  static _takeover(tool) {
    return {
      title: 'Needs you',
      detail: (tool.params && tool.params.reason) ? String(tool.params.reason) : LiteActionCard.TAKEOVER_FALLBACK,
      buttons: [['I did it, continue', true, 'takeover:continue'], ['Skip this step', false, 'takeover:skip']],
    };
  }
}
