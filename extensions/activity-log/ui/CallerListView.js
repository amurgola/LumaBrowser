import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class CallerListView {
  static ROW = '<label class="al-caller-row" res-style="masterOn ? \'\' : \'al-caller-row--disabled\'">'
    + '<div class="al-caller-row-main">'
    + '<span class="al-caller-row-name" res-prop="name"></span>'
    + ' <span class="al-caller-row-id" res-prop="caller"></span>'
    + ' <span class="al-caller-row-source" res-prop="source"></span>'
    + '<div class="al-caller-row-desc" res-prop="description" res-display="description"></div>'
    + '</div>'
    + '<span class="luma-switch"><input type="checkbox" res-prop="checked" res-onchange="res.toggleCaller" '
    + 'res-attr="{ disabled: !masterOn, \'data-caller\': caller }"><span class="luma-switch-track"></span></span>'
    + '</label>';

  static EMPTY = UiParts.empty('No callers registered yet. Extensions will appear here as they load.');

  static TEMPLATES = { alCallerRow: CallerListView.ROW, alNoCallers: CallerListView.EMPTY };

  static rows(callers, settings) {
    const masterOn = !!(settings && settings.enabled);
    const overrides = (settings && settings.enabledCallers) || {};
    return callers.map((caller) => ({
      key: caller.caller,
      caller: caller.caller,
      name: caller.label || caller.caller,
      source: caller.source || '',
      description: caller.description || '',
      checked: overrides[caller.caller] !== false,
      masterOn,
    }));
  }

  static options(callers) {
    return callers.map((caller) => ({ value: caller.caller, label: `${caller.label || caller.caller}` }));
  }

  static countText(callers) {
    return `${callers.length} caller${callers.length === 1 ? '' : 's'}`;
  }
}
