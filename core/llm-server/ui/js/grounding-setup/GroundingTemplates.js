import SetupTemplates from '../setup-ui/SetupTemplates.js';
import UiParts from '../templates/UiParts.js';

export default class GroundingTemplates {
  static INTRO = '<p class="luma-muted">A small vision model that finds buttons, icons and fields on screenshots, '
    + 'so the agent can click pages and apps whose markup does not name their controls. '
    + 'It runs on its own server beside your chat model.</p>';

  static PROBLEM = '<div class="plan-error" res-display="lastError"><div class="plan-error-title">Problem</div>'
    + '<div class="plan-error-advice" res="lastError"></div></div>';

  static recommended(listName, display) {
    return `<div${display ? ` res-display="${display}"` : ''} style="margin:8px 0" res="${listName}" res-use="groundingRec" res-use-by="kind" res-container></div>`;
  }

  static ACTIONS = '<div class="plan-action-row" res="actions" res-use="groundingAction" res-use-by="kind" res-container></div>';

  static FOLD = '<details class="setup-fold" data-fold-key="grounding.change" res-display="configured" res-attr="{ open: foldOpen }">'
    + '<summary><span class="setup-fold-title">Change vision model</span></summary>'
    + `<div class="setup-fold-body">${GroundingTemplates.recommended('foldRecommended')}`
    + '<div class="plan-action-row" res="foldActions" res-use="groundingAction" res-use-by="kind" res-container></div></div>'
    + '</details>';

  static DESKTOP = '<div class="defaults-row" res-display="desktopShown"><label>'
    + '<input type="checkbox" data-g-desktop res="desktopEnabled" res-onchange="res.desktop"> Allow desktop control</label></div>'
    + '<p class="luma-muted" res-display="desktopShown">Lets the agent see and click other apps on this PC (Windows UI '
    + 'Automation first, the grounding model for apps and games that draw their own UI). The chat asks before each click '
    + 'or keystroke. Games protected by anti-cheat and apps running as administrator are always refused.</p>';

  static MARKUP = GroundingTemplates.INTRO
    + '<div res="statusRows" res-use="setupKv" res-container></div>'
    + GroundingTemplates.PROBLEM
    + GroundingTemplates.recommended('recommended', '!configured')
    + GroundingTemplates.ACTIONS
    + GroundingTemplates.FOLD
    + '<p class="luma-muted">Loads when first needed and unloads after 10 idle minutes.</p>'
    + GroundingTemplates.DESKTOP;

  static REC_LABEL = '<span res-prop="label"></span>';

  static TEMPLATES = {
    ...SetupTemplates.KEY_VALUES,
    groundingRec: '<div class="defaults-row"></div>',
    'groundingRec:download': `<div class="defaults-row">${GroundingTemplates.REC_LABEL}<span><button type="button" `
      + 'class="luma-btn luma-btn--sm" res-style="downloadTone" res-attr="{ \'data-g-dl\': id, disabled: blocked }" '
      + 'res-prop="downloadLabel" res-onclick="res.download"></button></span></div>',
    'groundingRec:use': `<div class="defaults-row">${GroundingTemplates.REC_LABEL}<span><button type="button" `
      + 'class="luma-btn luma-btn--sm" res-attr="{ \'data-g-use\': id, disabled: blocked }" res-onclick="res.use">Use</button></span></div>',
    'groundingRec:inUse': `<div class="defaults-row">${GroundingTemplates.REC_LABEL}<span><span class="luma-badge ok">In use</span></span></div>`,
    'groundingRec:downloading': `<div class="defaults-row">${GroundingTemplates.REC_LABEL}<span>`
      + '<span class="luma-muted" res-prop="progressText"></span> '
      + UiParts.button({ label: 'Cancel', on: 'cancel', small: true, data: { 'g-cancel': '' } }) + '</span></div>',
    groundingAction: '<span></span>',
    'groundingAction:pick': UiParts.button({
      label: 'Choose a GGUF…', on: 'pick', small: true, data: { 'g-pick': '' }, attrs: 'disabled: disabled',
    }),
    'groundingAction:start': UiParts.button({ label: 'Start now', on: 'start', small: true, data: { 'g-start': '' }, attrs: 'disabled: disabled' }),
    'groundingAction:stop': UiParts.button({ label: 'Stop server', on: 'stop', tone: 'danger', small: true, data: { 'g-stop': '' } }),
    'groundingAction:clear': UiParts.button({ label: 'Remove', on: 'clear', small: true, data: { 'g-clear': '' }, attrs: 'disabled: disabled' }),
  };
}
