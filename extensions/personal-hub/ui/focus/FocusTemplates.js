import AssistantOffNote from '../widgets/AssistantOffNote.js';

export default class FocusTemplates {
  static OFF = '<div class="hub-fx-idle"><h1 class="hub-fx-task is-quiet" res-prop="title"></h1><div res-include="assistantOff"></div></div>';

  static UNAVAILABLE = '<div class="hub-fx-idle"><h1 class="hub-fx-task is-quiet">Focus is not available</h1>'
    + '<p class="hub-fx-hint" res-prop="hint"></p></div>';

  static SESSION = '<div class="hub-fx-session" res-attr="{ \'data-session\': item.sessionId, \'data-state\': item.sessionState }">'
    + '<h1 class="hub-fx-task" res-prop="title"></h1><p class="hub-fx-where" res-prop="where" res-display="item.where"></p>'
    + '<p class="hub-fx-timer" res-prop="timer"></p><div class="hub-fx-actions" res-prop="actions" res-use="fxSessionAction"></div></div>';

  static SESSION_ACTION = '<button type="button" class="hub-btn hub-fx-btn" res-style="item.primary ? \'hub-primary\' : \'\'" '
    + 'res-attr="{ \'data-act\': item.name, title: \'Press \' + item.letter, \'aria-keyshortcuts\': item.letter }" res-onclick="res.sessionAct">'
    + '<span res-prop="label"></span><kbd class="hub-fx-key" res-prop="letter"></kbd></button>';

  static CARD = '<section class="hub-fx-card" res-attr="{ \'data-card\': item.cardId, \'data-kind\': item.cardKind, \'aria-labelledby\': item.titleId }" '
    + 'res-prop="parts" res-use="fxPart" res-use-by="kind"></section>';

  static ACTION = '<button type="button" class="hub-btn hub-fx-btn" res-style="item.primary ? \'hub-primary\' : \'\'" '
    + 'res-attr="{ \'data-action\': item.id, title: \'Press \' + item.number, \'aria-keyshortcuts\': item.number }" res-onclick="res.cardAction">'
    + '<span res-prop="label"></span><kbd class="hub-fx-key" res-prop="number"></kbd></button>';
  static PLAIN_ACTION = '<button type="button" class="hub-btn hub-fx-btn" res-style="item.primary ? \'hub-primary\' : \'\'" '
    + 'res-attr="{ \'data-action\': item.id }" res-onclick="res.cardAction"><span res-prop="label"></span></button>';
  static CORRECTION = '<button type="button" class="hub-fx-quiet-btn" res-attr="{ \'data-action\': item.id }" res-onclick="res.cardAction">'
    + '<span res-prop="label"></span></button>';

  static EVIDENCE = '<li class="hub-fx-evidence-item"><span class="hub-fx-evidence-source" res-prop="source" res-display="item.source"></span>'
    + '<span class="hub-fx-evidence-text" res-prop="text"></span>'
    + '<button type="button" class="hub-link hub-fx-evidence-open" res-display="item.url" res-onclick="res.openEvidence">Open</button></li>';

  static INPUT_LABEL = '<label class="hub-fx-input-label" for="hub-fx-input" res-prop="label" res-display="item.label"></label>';

  static CHOICE_INPUT = `<div class="hub-fx-input" data-input="Choice">${FocusTemplates.INPUT_LABEL}`
    + '<div class="hub-fx-choices" role="group" res-attr="{ \'aria-label\': item.groupLabel }" res-prop="options" res-use="fxChoice"></div></div>';
  static CHOICE = '<button type="button" class="hub-btn hub-fx-btn hub-fx-choice" res-style="item.primary ? \'hub-primary\' : \'\'" '
    + 'res-attr="{ \'data-option\': item.id }" res-prop="label" res-onclick="res.choose"></button>';

  static PICKER = '<div class="hub-fx-idle"><h1 class="hub-fx-task is-quiet">Nothing in focus</h1>'
    + '<p class="hub-fx-hint">Start a session on one task. Everything else waits until you stop.</p>'
    + '<div class="hub-fx-offer" res-display="item.hasOffer" res-attr="{ \'data-task\': item.offerId }"><div class="hub-fx-offer-text">'
    + '<div class="hub-fx-offer-title" res-prop="offerTitle"></div><div class="hub-fx-where" res-prop="offerWhere" res-display="item.offerWhere"></div></div>'
    + '<button type="button" class="hub-btn hub-fx-btn hub-primary" res-onclick="res.startOffer">Start</button></div>'
    + '<div class="hub-fx-input"><label class="hub-fx-input-label" for="hub-fx-find" res-prop="findLabel"></label>'
    + '<input type="text" role="searchbox" id="hub-fx-find" class="hub-fx-field hub-fx-find" autocomplete="off" placeholder="Type part of its name" '
    + 'aria-controls="hub-fx-matches" res-prop="query" res-oninput="res.findInput" res-onkeydown="res.findKey">'
    + '<ul class="hub-fx-matches" id="hub-fx-matches" aria-label="Matching tasks" res-prop="matches" res-use="fxMatch" res-use-by="kind"></ul></div></div>';

  static MATCH = '<li><button type="button" class="hub-fx-match" res-style="item.offBoard ? \'is-off-board\' : \'\'" '
    + 'res-attr="{ \'data-task\': item.taskId }" res-onclick="res.startMatch"><span class="hub-fx-match-title" res-prop="title"></span>'
    + '<span class="hub-fx-match-where" res-prop="where" res-display="item.where"></span></button></li>';

  static DIGEST_HEADING = '<h2 class="hub-fx-input-label">Latest digest</h2>';

  static TEMPLATES = {
    'fxScreen:off': FocusTemplates.OFF,
    'fxScreen:unavailable': FocusTemplates.UNAVAILABLE,
    'fxScreen:session': FocusTemplates.SESSION,
    'fxScreen:card': FocusTemplates.CARD,
    'fxScreen:picker': FocusTemplates.PICKER,
    assistantOff: AssistantOffNote.TEMPLATE,
    fxSessionAction: FocusTemplates.SESSION_ACTION,
    'fxPart:label': '<p class="hub-fx-card-label" res-prop="text"></p>',
    'fxPart:title': '<h2 class="hub-fx-card-title" res-prop="text" res-attr="{ id: item.elementId }"></h2>',
    'fxPart:lines': '<div class="hub-fx-card-lines" res-prop="lines" res-use="fxLine"></div>',
    'fxPart:why': '<p class="hub-fx-why" res-prop="text"></p>',
    'fxPart:evidence': '<details class="hub-fx-evidence"><summary>Evidence</summary><ul res-prop="entries" res-use="fxEvidence"></ul></details>',
    'fxPart:actions': '<div class="hub-fx-actions" res-prop="actions" res-use="fxAction" res-use-by="keycap"></div>',
    'fxPart:corrections': '<div class="hub-fx-corrections" res-prop="actions" res-use="fxCorrection"></div>',
    'fxPart:Choice': FocusTemplates.CHOICE_INPUT,
    ...FocusTemplates._fields(),
    fxLine: '<p res-prop="text"></p>',
    fxEvidence: FocusTemplates.EVIDENCE,
    fxAction: FocusTemplates.ACTION,
    'fxAction:plain': FocusTemplates.PLAIN_ACTION,
    fxCorrection: FocusTemplates.CORRECTION,
    fxChoice: FocusTemplates.CHOICE,
    fxMatch: FocusTemplates.MATCH,
    'fxMatch:hint': '<li class="hub-fx-hint" res-prop="text"></li>',
  };

  static _fields() {
    const kinds = {
      Time: { attrs: 'type="time"', unit: '' },
      Duration: { attrs: 'type="number" min="1" step="5" inputmode="numeric"', unit: '<span class="hub-fx-input-unit">minutes</span>' },
      Text: { attrs: 'type="text" autocomplete="off"', unit: '' },
    };
    const templates = {};
    for (const [kind, { attrs, unit }] of Object.entries(kinds)) {
      templates[`fxPart:${kind}`] = FocusTemplates._field(kind, attrs, unit, true);
      templates[`fxPart:${kind}Bare`] = FocusTemplates._field(kind, attrs, unit, false);
    }
    return templates;
  }

  static _field(kind, attrs, unit, withButton) {
    const button = withButton
      ? '<button type="button" class="hub-btn hub-fx-btn hub-fx-submit" res-style="item.submitPrimary ? \'hub-primary\' : \'\'" '
        + 'res-prop="submitLabel" res-onclick="res.submitInput"></button>'
      : '';
    return `<div class="hub-fx-input" data-input="${kind}">${FocusTemplates.INPUT_LABEL}<div class="hub-fx-input-row">`
      + `<input id="hub-fx-input" class="hub-fx-field" ${attrs} res-prop="value" `
      + 'res-attr="{ placeholder: item.placeholder || null, \'aria-label\': item.ariaLabel || null }" res-onkeydown="res.inputKey">'
      + `${unit}${button}</div></div>`;
  }
}
