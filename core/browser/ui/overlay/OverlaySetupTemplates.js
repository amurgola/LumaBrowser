import OverlayMenuTemplates from './OverlayMenuTemplates.js';

export default class OverlaySetupTemplates {
  static PICK = OverlayMenuTemplates.PICK;

  static CLOSE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  static STOP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  static LINK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><path d="M8 12h8"/></svg>';

  static ICON_BUTTON_OPEN = `<button class="bd-setup-icon" ${OverlaySetupTemplates.PICK} res-onmouseenter="res.tipName" res-onmouseleave="res.tipEnd" `
    + 'res-attr="{ \'data-bd-action\': action, \'aria-label\': name }">';

  static TEXT = '<span class="bd-setup-text"><span class="bd-setup-title" res-prop="label"></span>'
    + '<span class="bd-setup-detail" res-prop="detail"></span></span>';

  static ICONS = '<span class="bd-slot" res-prop="icons" res-use="setupIcon" res-use-by="action"></span>';

  static PILL = '<div class="bd-setup"><div class="bd-setup-surface bd-setup-pill" role="status">'
    + `<button class="bd-setup-open" ${OverlaySetupTemplates.PICK} res-attr="{ 'data-bd-action': action }" `
    + 'res-onmouseenter="res.tipFixed" res-onmouseleave="res.tipEnd" aria-description="See what this does">'
    + `<span class="bd-setup-mark">${OverlaySetupTemplates.LINK_SVG}</span>${OverlaySetupTemplates.TEXT}</button>`
    + `${OverlaySetupTemplates.ICONS}</div></div>`;

  static RUNNING = '<div class="bd-setup"><div class="bd-setup-surface bd-setup-pill" role="status">'
    + `<span class="bd-setup-spin"></span>${OverlaySetupTemplates.TEXT}${OverlaySetupTemplates.ICONS}</div></div>`;

  static PART = '<p res-prop="text"></p>';
  static PART_WARNING = '<div class="bd-setup-warning" res-prop="text"></div>';
  static PART_STEPS = '<ol res-prop="steps" res-use="setupStep"></ol>';
  static STEP = '<li res-prop="text"></li>';

  static BUTTON = `<button ${OverlaySetupTemplates.PICK} res-style="primary ? 'bd-setup-primary' : ''" res-prop="label" `
    + 'res-attr="{ \'data-bd-action\': action }"></button>';

  static CARD = '<div class="bd-setup"><div class="bd-setup-surface bd-setup-card" res-style="cardCls" '
    + 'res-attr="{ role: role, \'aria-label\': ariaLabel }">'
    + '<div class="bd-setup-title" res-prop="label"></div>'
    + '<div class="bd-setup-source" res-display="source">Offered by <span res-prop="source"></span></div>'
    + '<div class="bd-setup-body" res-attr="{ style: bodyStyle }">'
    + '<div class="bd-slot" res-prop="parts" res-use="setupPart" res-use-by="kind"></div>'
    + '<label class="bd-setup-entry-label" res-display="hasInput && inputLabel" res-prop="inputLabel"></label>'
    + '<div class="bd-setup-entry" res-display="hasInput">'
    + '<input class="bd-setup-input" type="text" autocomplete="off" spellcheck="false" res-prop="draft" '
    + 'res-attr="{ placeholder: placeholder }" res-onkeydown="res.submitKey">'
    + '<button res-onmousedown="res.submit" res-attr="{ \'data-bd-action\': submitAction }">Submit</button></div></div>'
    + '<div class="bd-setup-actions" res-prop="buttons" res-use="setupButton"></div></div></div>';

  static TEMPLATES = {
    'surface:setupPill': OverlaySetupTemplates.PILL,
    'surface:setupRunning': OverlaySetupTemplates.RUNNING,
    'surface:setupCard': OverlaySetupTemplates.CARD,
    'setupIcon:setup-stop': `${OverlaySetupTemplates.ICON_BUTTON_OPEN}${OverlaySetupTemplates.STOP_SVG}</button>`,
    setupIcon: `${OverlaySetupTemplates.ICON_BUTTON_OPEN}${OverlaySetupTemplates.CLOSE_SVG}</button>`,
    setupPart: OverlaySetupTemplates.PART,
    'setupPart:warning': OverlaySetupTemplates.PART_WARNING,
    'setupPart:steps': OverlaySetupTemplates.PART_STEPS,
    setupStep: OverlaySetupTemplates.STEP,
    setupButton: OverlaySetupTemplates.BUTTON,
  };
}
